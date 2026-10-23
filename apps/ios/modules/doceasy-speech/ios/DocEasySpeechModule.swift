import ExpoModulesCore
import AVFoundation
import Speech
import UIKit

private final class DocEasySpeechException: Exception {
  private let detail: String
  init(_ message: String) { self.detail = message; super.init() }
  override var reason: String { detail }
}

public class DocEasySpeechModule: Module {
  private var engine: AVAudioEngine?
  private var request: SFSpeechAudioBufferRecognitionRequest?
  private var task: SFSpeechRecognitionTask?
  private var recognizer: SFSpeechRecognizer?
  private var activeID: String?
  private var tapInstalled = false
  private var stopping = false
  private var stopPromise: Promise?
  private var observers: [NSObjectProtocol] = []

  public func definition() -> ModuleDefinition {
    Name("DocEasySpeech")
    Events("speechEvent")

    AsyncFunction("capabilities") { (locale: String) -> [String: Any] in
      let recognizer = SFSpeechRecognizer(locale: Locale(identifier: locale))
      return ["available": recognizer?.isAvailable == true,
              "onDevice": recognizer?.supportsOnDeviceRecognition == true,
              "locale": locale, "platform": "ios"]
    }.runOnQueue(.main)

    AsyncFunction("permissions") { (promise: Promise) in
      SFSpeechRecognizer.requestAuthorization { status in
        guard status == .authorized else { promise.resolve(false); return }
        AVAudioSession.sharedInstance().requestRecordPermission { granted in promise.resolve(granted) }
      }
    }

    AsyncFunction("start") { (sessionID: String, locale: String, localOnly: Bool) throws in
      guard self.activeID == nil else { throw DocEasySpeechException("Captação já ativa.") }
      guard SFSpeechRecognizer.authorizationStatus() == .authorized,
            AVAudioSession.sharedInstance().recordPermission == .granted else {
        throw DocEasySpeechException("Permissões de captação não concedidas.")
      }
      guard let recognizer = SFSpeechRecognizer(locale: Locale(identifier: locale)), recognizer.isAvailable else {
        throw DocEasySpeechException("Reconhecimento indisponível para o idioma solicitado.")
      }
      // Enforce the requested locale. NEVER silently fall back to the network.
      guard !localOnly || recognizer.supportsOnDeviceRecognition else {
        throw DocEasySpeechException("Reconhecimento local indisponível para este idioma.")
      }
      let request = SFSpeechAudioBufferRecognitionRequest()
      request.requiresOnDeviceRecognition = localOnly
      request.shouldReportPartialResults = true
      request.taskHint = .dictation
      if #available(iOS 16, *) { request.addsPunctuation = true }
      let engine = AVAudioEngine()
      self.activeID = sessionID
      self.recognizer = recognizer
      self.request = request
      self.engine = engine
      self.stopping = false
      do {
        let audio = AVAudioSession.sharedInstance()
        try audio.setCategory(.record, mode: .measurement, options: [.duckOthers])
        try audio.setActive(true)
        let input = engine.inputNode
        let format = input.outputFormat(forBus: 0)
        guard format.sampleRate > 0, format.channelCount > 0 else {
          throw DocEasySpeechException("Entrada de áudio indisponível.")
        }
        // Buffers go directly to Apple's request. No AVAudioFile/recorder/upload queue.
        input.installTap(onBus: 0, bufferSize: 1024, format: format) { buffer, _ in request.append(buffer) }
        self.tapInstalled = true
        self.task = recognizer.recognitionTask(with: request) { [weak self] result, error in
          DispatchQueue.main.async {
            guard let self = self, self.activeID == sessionID else { return }
            if let result = result {
              self.sendEvent("speechEvent", ["type": "result", "sessionId": sessionID,
                "chunkId": sessionID, "text": result.bestTranscription.formattedString, "isFinal": result.isFinal])
              if result.isFinal { self.finish("ended", notify: true); return }
            }
            if error != nil {
              // Never log audio, transcript or provider diagnostic payloads.
              self.sendEvent("speechEvent", ["type": "error", "sessionId": sessionID, "code": "interrupted"])
              self.finish("ended", notify: false)
            }
          }
        }
        engine.prepare()
        try engine.start()
        self.sendEvent("speechEvent", ["type": "state", "sessionId": sessionID, "phase": "listening"])
      } catch {
        self.finish("ended", notify: false)
        throw error
      }
    }.runOnQueue(.main)

    AsyncFunction("stop") { (sessionID: String, promise: Promise) in
      guard self.activeID == sessionID else { promise.resolve(nil); return }
      guard !self.stopping else { promise.reject(DocEasySpeechException("Encerramento já em andamento.")); return }
      self.stopping = true
      self.stopPromise = promise
      self.stopInput()
      self.request?.endAudio()
      // Preserve partial text in JS if Apple doesn't return a final result; never fabricate one.
      DispatchQueue.main.asyncAfter(deadline: .now() + 3) { [weak self] in
        guard let self = self, self.activeID == sessionID else { return }
        self.finish("ended", notify: true)
      }
    }.runOnQueue(.main)

    AsyncFunction("abort") { (sessionID: String) in
      if self.activeID == sessionID { self.finish("ended", notify: false) }
    }.runOnQueue(.main)

    AsyncFunction("protectVault") { (path: String) throws in
      let root = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].standardizedFileURL.path
      guard let candidate = path.hasPrefix("file://") ? URL(string: path) : URL(fileURLWithPath: path) else { throw DocEasySpeechException("Pasta do cofre inválida.") }
      let url = candidate.standardizedFileURL
      guard url.path.hasPrefix(root + "/") else { throw DocEasySpeechException("Pasta do cofre inválida.") }
      try FileManager.default.setAttributes([.protectionKey: FileProtectionType.complete], ofItemAtPath: url.path)
      var excludedURL = url
      var values = URLResourceValues()
      values.isExcludedFromBackup = true
      try excludedURL.setResourceValues(values)
    }.runOnQueue(.main)

    OnCreate {
      DispatchQueue.main.async {
        for name in [UIApplication.didEnterBackgroundNotification,
                     AVAudioSession.interruptionNotification,
                     AVAudioSession.mediaServicesWereLostNotification,
                     AVAudioSession.routeChangeNotification] {
          self.observers.append(NotificationCenter.default.addObserver(forName: name, object: nil, queue: .main) { [weak self] notification in
            guard let self = self, self.activeID != nil else { return }
            if name == AVAudioSession.routeChangeNotification {
              let reason = notification.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt
              guard reason == AVAudioSession.RouteChangeReason.oldDeviceUnavailable.rawValue else { return }
            }
            self.finish("interrupted", notify: true)
          })
        }
      }
    }
    OnDestroy {
      self.observers.forEach { NotificationCenter.default.removeObserver($0) }
      self.observers.removeAll()
      self.finish("ended", notify: false)
    }
  }
  private func stopInput() {
    engine?.stop()
    if tapInstalled { engine?.inputNode.removeTap(onBus: 0); tapInstalled = false }
  }
  private func finish(_ state: String, notify: Bool) {
    let sessionID = activeID
    activeID = nil
    stopInput()
    request?.endAudio()
    task?.cancel()
    task = nil
    request = nil
    recognizer = nil
    engine = nil
    stopping = false
    try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
    stopPromise?.resolve(nil)
    stopPromise = nil
    if notify, let sessionID = sessionID {
      sendEvent("speechEvent", ["type": "state", "sessionId": sessionID, "phase": state])
    }
  }
}