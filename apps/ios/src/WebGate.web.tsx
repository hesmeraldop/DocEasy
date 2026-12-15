import {useEffect,useRef,useState,type ReactNode} from 'react';
import {ScrollView,Text,TextInput,View} from 'react-native';
import {Button,Copy,Notice,useUI} from './components';
import {PwaStatus} from './PwaStatus';
import {hasBrowserVault,openEncryptedBrowserVault} from './storage/browserVault';
import {selectBrowserVault} from './storage/vault.web';
import {MemoryMobileRepository} from '../../../packages/clinical-core/mobile';

import {Portal} from './Portal.web';

export function WebGate({children}:{children:ReactNode}){
 const [legacy,show]=useState(false);
 return window.docEasyRelease&&!legacy?<Portal legacy={()=>show(true)}/>:<LocalGate>{children}</LocalGate>;
}
function LocalGate({children}:{children:ReactNode}){
 const {c}=useUI();
 const [ready,setReady]=useState(false),[checking,setChecking]=useState(true),[exists,setExists]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[password,setPassword]=useState(''),[confirmation,setConfirmation]=useState(''),[challenge,setChallenge]=useState(false);
 const resolvePassword=useRef<((value:string|null)=>void)|null>(null);
 useEffect(()=>{hasBrowserVault().then(setExists).catch(()=>setError('Cofre indisponível neste navegador. A demonstração temporária continua disponível.')).finally(()=>setChecking(false));return()=>resolvePassword.current?.(null);},[]);
 const requestPassword=()=>new Promise<string|null>(resolve=>{resolvePassword.current=resolve;setPassword('');setError('');setChallenge(true);});
 async function enter(){
  if(busy||checking)return;setError('');
  if(challenge){resolvePassword.current?.(password);resolvePassword.current=null;setPassword('');setChallenge(false);return;}
  if(!exists&&(password.length<12||password!==confirmation)){setError('Use pelo menos 12 caracteres e confirme a mesma senha.');return;}
  setBusy(true);
  try{const repository=await openEncryptedBrowserVault(password,requestPassword);selectBrowserVault(repository);setPassword('');setConfirmation('');setReady(true);}
  catch(e){setError((e as Error).message);}
  finally{setBusy(false);}
 }
 const gate=<ScrollView contentContainerStyle={{flexGrow:1,justifyContent:'center',backgroundColor:c.bg,padding:24,paddingTop:50,paddingBottom:40}} keyboardShouldPersistTaps="handled"><View style={{width:'100%',maxWidth:480,alignSelf:'center',gap:14}}>
 <Text accessibilityRole="header" style={{fontSize:34,fontWeight:'700',color:c.accent}}>DocEasy.</Text>
 <Copy bold>{challenge?'Desbloquear atendimento':exists?'Abrir seu cofre de teste':'Consultas e documentos médicos'}</Copy>
 <Copy>Acesse Documentos para criar rascunhos em PDF. Use apenas dados fictícios. A emissão clínica está desativada.</Copy>
 {!challenge&&<><Copy small muted>O cofre salva os registros criptografados neste navegador. A senha não é enviada nem armazenada. Sem ela, ou se você apagar os dados do site, não há recuperação. Safari e o app da Tela de Início podem ter armazenamentos separados: faça o cadastro de teste já no app instalado.</Copy><Notice message="Para instalar no iPhone/iPad: abra este endereço no Safari → Compartilhar → Adicionar à Tela de Início → Abrir como App (se aparecer). Abra pelo ícone criado."/><PwaStatus/><Copy small muted>A interface pode abrir offline após o primeiro carregamento. A fala do navegador exige disponibilidade do serviço e conexão. O áudio não é gravado pelo DocEasy.</Copy></>}
 <Copy bold>Senha do cofre</Copy>
 <TextInput accessibilityLabel="Senha do cofre" secureTextEntry autoCapitalize="none" autoCorrect={false} value={password} onChangeText={setPassword} maxLength={256} onSubmitEditing={()=>void enter()} style={{backgroundColor:c.surface,borderColor:c.border,borderWidth:1,borderRadius:9,padding:14,fontSize:16,color:c.text}}/>
 {!exists&&!challenge&&<><Copy bold>Confirmar senha</Copy><TextInput accessibilityLabel="Confirmar senha" secureTextEntry autoCapitalize="none" autoCorrect={false} value={confirmation} onChangeText={setConfirmation} maxLength={256} style={{backgroundColor:c.surface,borderColor:c.border,borderWidth:1,borderRadius:9,padding:14,fontSize:16,color:c.text}}/></>}
 {!!error&&<Notice message={error} error/>}
 <Button label={busy?'Abrindo cofre…':challenge||exists?'Desbloquear cofre':'Criar cofre de teste'} primary disabled={busy||checking} onPress={()=>void enter()}/>
 {challenge?<Button label="Cancelar desbloqueio" onPress={()=>{resolvePassword.current?.(null);resolvePassword.current=null;setPassword('');setChallenge(false);}}/>:<Button label="Usar demonstração temporária" disabled={busy} onPress={()=>{selectBrowserVault(new MemoryMobileRepository());setPassword('');setConfirmation('');setReady(true);}}/>}
 {!challenge&&<Copy small muted>Na demonstração temporária, os dados se perdem ao fechar ou recarregar. O cofre não é backup e não sincroniza com outros aparelhos.</Copy>}
 </View></ScrollView>;
 return <View style={{flex:1}}>{ready&&<View style={{flex:1,display:challenge?'none':'flex'}}>{children}</View>}{(!ready||challenge)&&gate}</View>;
}