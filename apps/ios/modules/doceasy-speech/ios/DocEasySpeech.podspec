Pod::Spec.new do |s|
 s.name = 'DocEasySpeech'
 s.version = '0.3.0'
 s.summary = 'Foreground speech recognition for DocEasy'
 s.description = 'Apple Speech, with explicit local enforcement and no audio-file writer.'
 s.author = 'DocEasy'
 s.homepage = 'https://docs.expo.dev/modules/'
 s.license = { :type => 'Proprietary' }
 s.platforms = { :ios => '15.1' }
 s.source = { :git => '' }
 s.static_framework = true
 s.dependency 'ExpoModulesCore'
 s.frameworks = 'Speech', 'AVFoundation'
 s.swift_version = '5.9'
 s.source_files = '**/*.{h,m,mm,swift}'
end