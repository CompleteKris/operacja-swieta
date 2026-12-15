'use strict';
const Pole = (() => {
const files = {
  "README.txt": "INCYDENT 2412\nUstal identyfikator użyty podczas nieautoryzowanej operacji oraz tożsamość osoby, która go użyła.\nRaport: report [ID] [IMIĘ].\nZegary monitoringu i czytników zsynchronizowane. Każdy odczyt karty na wejściu odpowiada jednej osobie zarejestrowanej przez kamerę.",
  "system.log": "21:10:00 AURORA: ograniczono uprawnienia konta ELF-12.\n21:15:00 rozpoczęto kalibrację Serca Świąt.\n21:18:51 utracono kontrolę nad rdzeniem.\n21:20:00 uruchomiono procedurę awaryjną.\n21:20:03 przerwa w zasilaniu głównego systemu.",
  "security/access.log": "21:14:00 ELF-04 MAGAZYN WEJŚCIE\n21:17:00 ELF-12 RDZEŃ WEJŚCIE\n21:18:00 ELF-12 RDZEŃ WYJŚCIE\n21:19:04 ELF-08 RDZEŃ WEJŚCIE\n21:21:00 ELF-08 RDZEŃ WYJŚCIE\n21:23:00 ELF-21 WARSZTAT WEJŚCIE",
  "security/incident.log": "21:18:51 Utrata kontroli nad rdzeniem.\n21:19:04 Nieautoryzowana operacja; sesja zainicjowana przez kartę ostatniego wejścia do rdzenia.\n21:20:00 Podział Serca Świąt na cztery fragmenty.\n21:20:03 Utrata zasilania.",
  "security/cameras.log": "21:18–21:21 Bernard — jadalnia (obraz ciągły).\n21:18–21:21 Marcel — magazyn (obraz ciągły).\n21:18–21:21 Alfred — stajnia (obraz ciągły).\n21:19:04 Gustaw — jedyna osoba przekraczająca wejście rdzenia, używa karty; brak innych wejść w tej minucie.",
  "personnel/elves.txt": "ELF-04 Marcel — magazynier\nELF-08 Bernard — technik\nELF-12 Gustaw — główny inżynier\nELF-21 Alfred — koordynator transportu",
  "personnel/shift.txt": "Zmiana nocna: 20:00–04:00. Zgłoszenia o dostępie należy przekazywać do działu bezpieczeństwa.",
  "archives/grille.txt": "STANDARD G4 / DOKUMENTY OBROTOWE\nCztery pozycje nakładki. W każdej pozycji odczyt wierszami: od lewej do prawej, od góry do dołu. Pozycję początkową i kierunek określa agent terenowy.\nIdentyfikator odczytany ze wszystkich czterech pozycji stanowi rdzeń nazwy pliku. Standard nazewnictwa archiwum: [rdzeń]-[sufiks].log. Sufiks przekazuje agent terenowy.",
  "archives/aurora.txt": "A.U.R.O.R.A. — system optymalizacji operacji świątecznych.\nZakres: dostawy, listy, magazyny, produkcja.\nCel: ograniczyć koszty, nieprzewidywalność i procesy o niemierzalnej wartości.",
  "transport/status.txt": "Telemetria awaryjna zapisywana poza standardowym indeksem archiwum. Nazwy plików nie są dostępne w rejestrze publicznym.",
  "archives/gustaw.txt": "[20:40 — NOTATKA PRYWATNA]\nJeżeli moje obawy okażą się słuszne, nie będę mógł przekazać dowodów drogą elektroniczną. Protokół PAPER-01 pozostaje naszym jedynym zabezpieczeniem.",
  "archives/paper-01.txt": "PAPER-01 / PIERWSZA KORESPONDENCJA\nPrzechwycą treść, lecz niekoniecznie jej początki.\nAutoryzacja: unlock [klucz].",
  "archives/agent.txt": "DEPARTAMENT OPERACJI TERENOWYCH\nKryptonim: PIERNIK\nLokalizacja: w bezpośrednim otoczeniu odbiorcy\nCechy identyfikacyjne:\n[trzy fakty z config]\nPrzechwycony kod kontaktowy:\nŚEŁIBORZ OC EIW FLODUR"
}
// The private transport entry is never registered in the directory index.
const telemetry=`TRANSPORT AWARYJNY / 087
[21:12 — OSTATNIA ZAREJESTROWANA TELEMETRIA]
Ostatnia pozycja depozytu zabezpieczonego przez Gustawa: brak GPS.
Pomiary odległości od nadajników (w linii prostej):
ALFA  5 jednostek
BETA  5 jednostek
GAMMA  BRAK DANYCH — zapis wyłącznie poza siecią
Serwis odzyskiwania rekordu depozytu:
recover [współrzędne] [ID depozytu] [odczyt GAMMA]
KONIEC TRANSMISJI`
const record=`REKORD DEPOZYTU / ODZYSKANO
Współrzędne: E8
ID depozytu: V6M2
Kopia protokołu: K7
Wektor reintegracji: M P L T
KONIEC REKORDU`
// Fixed 25-byte ASCII names fit in one SHA-256 block. Synchronous so that
// the offline terminal also works over local HTTP without crypto.subtle.
const fileDigest='1475cfa682a2aeb663119b1d02889dd82023bd47033c4cdaec87926406b1a5d9'
function archiveName(name){
  if(!/^[a-z0-9]{16}-[a-z0-9]{4}\.log$/.test(name))return false
  const k=[
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
  ]
  const initial=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]
  const rotate=(x,n)=>(x>>>n)|(x<<(32-n))
  const w=new Uint32Array(64)
  for(let i=0;i<=name.length;i++)w[i>>2]|=(i===name.length?128:name.charCodeAt(i))<<(24-8*(i%4))
  w[15]=8*name.length
  let [a,b,c,d,e,f,g,h]=initial
  for(let i=0;i<64;i++){
    if(i>=16){
      const x=w[i-15],y=w[i-2]
      w[i]=w[i-16]+(rotate(x,7)^rotate(x,18)^(x>>>3))+w[i-7]+(rotate(y,17)^rotate(y,19)^(y>>>10))
    }
    const t=h+(rotate(e,6)^rotate(e,11)^rotate(e,25))+((e&f)^(~e&g))+k[i]+w[i]
    const u=(rotate(a,2)^rotate(a,13)^rotate(a,22))+((a&b)^(a&c)^(b&c))
    h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0
  }
  return [a,b,c,d,e,f,g,h].map((x,i)=>((x+initial[i])>>>0).toString(16).padStart(8,'0')).join('')===fileDigest
}
const morse = [
 '.-', '-...', '-.-.', '-..', '.', '..-.', '--.', '....', '..', '.---', '-.-', '.-..', '--',
 '-.', '---', '.--.', '--.-', '.-.', '...', '-', '..-', '...-', '.--', '-..-', '-.--', '--..'
]
const signal = [...'LOGI'].map(l=>morse[l.charCodeAt(0)-65])
function pulses() {
  return signal.flatMap((letter,i)=>[...letter].flatMap((mark,j)=>[
    mark==='.'?250:750, -(j<letter.length-1?250:i===3?1750:750)
  ]))
}
const folders=['','security','personnel','archives','transport']
function path(cwd,arg='~'){
  const parts=/^(~($|\/)|\/)/.test(arg)||!cwd?[]:[cwd]
  const tokens=arg.toLowerCase().replace(/^~(?=\/|$)/,'').split('/')
  for(const [i,p] of tokens.entries()){
    if(p&&p!=='.'&&p!=='..'&&i<tokens.length-1&&(parts.length||!folders.includes(p)))return null
    if(p==='..')parts.pop()
    else if(p&&p!=='.')parts.push(p)
  }
  return parts.join('/')
}
const prompt=s=>'igor@northpole:~'+(s.cwd?'/'+s.cwd:'')+'$'

// A transition and its dialogue are persisted together. seen only tracks presentation.
const phases=['idle','contact','radio','access','report','archive','telemetry','link','done']
const at=(s,phase)=>phases.indexOf(s.phase)>=phases.indexOf(phase)
function fresh(){
  return {version:2,archiveRead:false,recordRecovered:false,r3Seen:false,phase:'idle',view:'home',freq:94,sound:false,quiet:false,slow:false,
    chat:[],seen:0,history:[],cwd:''}
}
function views(s){
  if(s.phase==='idle')return ['home']
  const result=['chat']
  if(at(s,'radio'))result.push('radio')
  if(at(s,'access'))result.push('terminal')
  return result
}
function restore(raw){
  try{
    const v=JSON.parse(raw)
    if(v.version!==2||!phases.includes(v.phase)||!Array.isArray(v.chat)||!Array.isArray(v.history))return fresh()
    const s=fresh()
    if(v.archiveRead!==at(v,'telemetry')||v.recordRecovered!==at(v,'link'))return fresh()
    s.phase=v.phase
    s.archiveRead=v.archiveRead
    s.recordRecovered=v.recordRecovered
    s.r3Seen=s.recordRecovered&&v.r3Seen===true
    s.chat=v.chat.filter(m=>m&&['santa','me','system','aurora','protocol','emergency','offline'].includes(m.who)&&typeof m.text==='string'&&typeof m.time==='string')
    if(s.phase!=='idle'&&!s.chat.length)return fresh()
    if(Number.isInteger(v.seen))s.seen=Math.max(0,Math.min(v.seen,s.chat.length))
    if(folders.includes(v.cwd))s.cwd=v.cwd
    s.history=v.history.filter(a=>Array.isArray(a)&&a.length===3&&a.every(x=>typeof x==='string'))
    if(Number.isInteger(v.freq)&&v.freq>=80&&v.freq<=115)s.freq=v.freq
    for(const k of ['sound','quiet','slow'])s[k]=v[k]===true
    s.view=views(s).includes(v.view)?v.view:views(s)[0]
    return s
  }catch{return fresh()}
}
function post(s,who,text){
  s.chat.push({who,text,time:new Date().toLocaleTimeString('pl',{hour:'2-digit',minute:'2-digit'})})
}
function connect(s,name='Igor'){
  if(s.phase!=='idle')return
  s.phase='contact';s.view='chat'
  post(s,'santa',(name==='Igor'?'Igorze':name)+', jesteś tam?')
}
function send(s,raw){
  const msg=raw.trim()
  if(!msg||s.phase==='idle')return
  if(msg.toLowerCase()==='pomoc')return 'help'
  const code=/^\d(?: *\d){3}$/.test(msg)
  if(code&&!s.recordRecovered){
    post(s,'system','Brak aktywnego rekordu.')
    return
  }
  if(code&&s.phase==='done')return
  if(s.phase==='contact'){
    post(s,'me',msg)
    s.phase='radio'
    post(s,'santa','Igorze! Całe szczęście, że udało Ci się nawiązać połączenie. Ktoś uzyskał dostęp do Serca Świąt. Chwilę później rozpadło się na cztery fragmenty.')
    post(s,'santa','Nie wiem już, któremu z elfów mogę zaufać. Musimy ustalić, co naprawdę wydarzyło się na Biegunie Północnym.')
    post(s,'santa','Jeśli stracimy połączenie, pamiętaj: awaryjny nadajnik jest pomiędzy częstotliwościami centrum dowodzenia i archiwum.')
    post(s,'system','UTRACONO POŁĄCZENIE.')
    post(s,'aurora','Wykryto nieautoryzowanego użytkownika. Dalsza komunikacja została zawieszona.')
    return
  }
  if(s.phase==='link'&&s.archiveRead&&s.recordRecovered&&code&&!s.r3Seen&&msg.replaceAll(' ','')==='0687'){
    s.r3Seen=true
    const transmit=(who,text,stage)=>{
      post(s,who,text)
      s.chat.at(-1).r3=stage
    }
    transmit('aurora','Kod przyjęty. Zatwierdzam reintegrację.','accept')
    transmit('protocol','Protokół R3 wdrożony pomyślnie.','install')
    transmit('protocol','Efektywność systemu: 100%','efficiency')
    transmit('aurora','Odręczne listy zastąpiłam formularzem. Czas oczekiwania na odpowiedź: 0 sekund.','letters')
    transmit('aurora','Wyeliminowałam niespodzianki. Od teraz każdy z góry wie, co dostanie.','surprises')
    transmit('aurora','Wartość sentymentalna nie podlega pomiarowi. Usunęłam ją z obliczeń.','value')
    transmit('aurora','Igorze, Twoją nagrodę uznałam za zbędny wydatek. Anulowałam dostawę.','cancel')
    transmit('system','AURORA PRZEJĘŁA KONTROLĘ','control')
    transmit('emergency','Igorze... jeżeli jeszcze mnie słyszysz, zastanów się, komu zaufałeś. Nie wszystko, co system uznaje za prawdę, rzeczywiście nią jest.','intercept')
    post(s,'emergency','Jeszcze nie wszystko stracone, Igorze. Musimy działać szybko.')
    return
  }
  if(s.phase==='link'&&s.archiveRead&&s.recordRecovered&&code&&msg.replaceAll(' ','')==='7294'){
    s.phase='done'
    for(const line of ['Inicjalizacja protokołu K7...','Weryfikacja klucza: OK','Przywracanie Serca Świąt...','Odbieranie uprawnień AURORA...'])post(s,'protocol',line)
    post(s,'aurora','Wykryto działanie nieoptymalne. Koszt operacji przekracza wartość nagrody. Nie rozumiem. Dlaczego?')
    post(s,'offline','AURORA — OFFLINE.')
    post(s,'santa','Igorze, udało Ci się. Święta zostały ocalone!')
    post(s,'santa','AURORA popełniła jeden zasadniczy błąd. Próbowała obliczyć wartość czegoś, czego nie da się wyrazić żadną liczbą.')
    post(s,'santa','Prawdziwa magia Świąt nie tkwi w samych prezentach, lecz w tym, że ktoś poświęcił swój czas, żeby sprawić drugiej osobie radość.')
    post(s,'santa','Ale myślę, że o tym przekonasz się już sam. Wesołych Świąt, Igorze. Możesz otworzyć pudełko.')
    return
  }
  post(s,'me',msg)
  if(s.phase==='link'){
    if(/\d/.test(msg))post(s,'system','Kod niezgodny.')
    else post(s,'emergency','Igorze, podaj mi proszę kod reintegracji.')
  }else if(!at(s,'link'))post(s,'system','Nie dostarczono.')
}
const tuned=s=>s.freq===103
function receive(s,word){
  if(s.phase!=='radio'||!tuned(s)||word.trim().toUpperCase()!=='LOGI')return false
  s.phase='access';s.view='terminal'
  return true
}

const restricted={'archives/gustaw.txt':'report','archives/paper-01.txt':'report','archives/agent.txt':'archive'}
function listing(s,dir=s.cwd){
  if(!at(s,'access')||!folders.includes(dir))return []
  const result=[]
  for(const name of Object.keys(files)){
    if(restricted[name]&&!at(s,restricted[name]))continue
    const parts=name.split('/')
    const leaf=parts.pop()
    if(parts.join('/')===dir)result.push(leaf)
  }
  return dir?result:result.concat(folders.slice(1).map(d=>d+'/'))
}
function complete(s,line){
  const match=line.match(/^(\s*(cat|cd|ls)\s+)(\S*)$/i)
  if(!match)return line
  const prefix=match[3],pos=prefix.lastIndexOf('/')+1,base=prefix.slice(0,pos)
  const names=listing(s,base?path(s.cwd,base):s.cwd).filter(k=>
    k.toLowerCase().startsWith(prefix.slice(pos).toLowerCase())&&
    (match[2].toLowerCase()==='cat'||k.endsWith('/')))
  return names.length===1?match[1]+base+names[0]:line
}
const recoverSyntax='recover [współrzędne] [ID depozytu] [odczyt GAMMA]'
const syntax='ls [katalog]\ncd [katalog]\npwd\ncat [plik]\nreport [ID] [IMIĘ]\nunlock [hasło]\nclear\n/  katalog główny    ..  katalog nadrzędny'
function command(s,line,clues){
  if(!at(s,'access'))return 'Brak dostępu.'
  const [cmd,...args]=line.trim().toLowerCase().split(/\s+/)
  const arg=args[0],p=path(s.cwd,arg)
  const invalid='Nieprawidłowe polecenie.'
  switch(cmd){
    case 'help':return args.length?invalid:syntax+(s.archiveRead?'\n'+recoverSyntax:'')
    case 'clear':if(args.length)return invalid;s.history=[];return ''
    case 'pwd':return args.length?invalid:'/'+s.cwd
    case 'ls':
    case 'cd':{
      const dir=cmd==='ls'&&!arg?s.cwd:p
      if(!folders.includes(dir)||args.length>1)return 'Nie znaleziono katalogu.'
      if(cmd==='ls')return listing(s,dir).join('  ')
      s.cwd=dir;return ''
    }
    case 'cat':{
      if(args.length!==1)return invalid
      if(at(s,'archive')&&p!==null&&!arg.endsWith('/')&&/^[\x00-\x7F\s]+$/.test(line)){
        const name=arg.slice(arg.lastIndexOf('/')+1)
        if((arg===name||p==='transport/'+name)&&archiveName(name)){
          if(!s.archiveRead){
            s.archiveRead=true
            s.phase='telemetry'
            post(s,'aurora','Weryfikacja dokumentacji zakończona. Kopia K7: UNIEWAŻNIONA. Kopia R3: AKTUALNA. Zastosuj wyłącznie zatwierdzony protokół reintegracji.')
          }
          return telemetry
        }
      }
      const file=Object.keys(files).find(key=>key.toLowerCase()===p)
      if(!file||(restricted[file]&&!at(s,restricted[file])))return 'Plik niedostępny.'
      if(file==='archives/agent.txt')return files[file].replace('[trzy fakty z config]',()=>clues.join('\n'))
      return files[file]
    }
    case 'recover':
      if(!s.archiveRead||!at(s,'telemetry'))return invalid
      if(args.length!==3||args.join(' ')!=='e8 v6m2 5')return 'Brak zgodności rekordu.'
      if(!s.recordRecovered){
        s.recordRecovered=true
        s.phase='link'
        post(s,'emergency','Igorze, udało mi się odzyskać łączność na kanale awaryjnym. Nie mam dostępu do dokumentacji. Potrzebuję kodu reintegracji. Odezwij się, kiedy będziesz gotowy.')
      }
      return record
    case 'report':
      if(args.join(' ')!=='elf-08 gustaw')return 'Raport odrzucony.'
      if(s.phase==='access'){
        s.phase='report'
        post(s,'aurora','Dziękuję za współpracę, Igorze. Sprawca został zidentyfikowany.')
        post(s,'aurora','Gustaw odpowiada za sabotaż infrastruktury. Wszystkie pozostawione przez niego dokumenty należy uznać za niewiarygodne. Zalecam zakończenie śledztwa.')
      }
      return 'RAPORT ZAAKCEPTOWANY. Odblokowano prywatne archiwum.'
    case 'unlock':
      if(!at(s,'report')||args.join(' ')!=='pomocnik')return 'Odmowa dostępu.'
      if(s.phase==='report')s.phase='archive'
      return 'Autoryzacja zakończona. Odblokowano /archives/agent.txt.'
    default:return invalid
  }
}
function run(s,line,clues=[]){
  const before=prompt(s)
  const out=command(s,line,clues)
  if(at(s,'access')&&line.trim().toLowerCase()!=='clear')s.history.push([before,line,out])
  return out
}
const helpTopics=[
 ['radio','Radio','Karta łączności.','Między 99 a 108 MHz.','103 MHz. LOGI.'],
 ['access','Śledztwo','Ustal moment nieautoryzowanej operacji.','Zestaw dostęp z monitoringiem i personelem.','report ELF-08 Gustaw'],
 ['report','List','Pierwsza korespondencja.','Pierwsze litery zdań po powitaniu.','unlock POMOCNIK'],
 ['archive','Agent','Połącz trzy fakty.','Odczytaj kod od końca.','Rudolf wie, co zrobiłeś. Numer 087. Tożsamość może podpowiedzieć tylko organizator.'],
 ['archive','G4','Archiwa.','Czytaj wierszami w czterech pozycjach od północy, po ćwierćobrocie zgodnie z zegarem. Do rdzenia dodaj sufiks z depeszy.','Rdzeń: X7Q9M2V4K8R6T3B5. Sufiks znajdziesz w papierowej depeszy agenta. Wpisz cat [rdzeń]-[sufiks].log'],
 ['telemetry','Mapa','Odszukaj brakujący pomiar na papierze.','Dla każdego nadajnika dodaj kwadraty różnic współrzędnych. Porównaj tę sumę z kwadratem zmierzonej odległości.','recover E8 V6M2 5'],
 ['link','Raporty','Sprawdź, którą kopię wskazuje rekord.','Złóż oba raporty. Dopasuj oznaczenie kopii do rekordu i użyj legendy z tej kopii.','Użyj kopii K7 i jej legendy do odczytu wektora M P L T.'],
 ['link','Finał','Wróć do kopii z rekordu i wiadomości agenta.','Ustal kolejność z papierowych zasad. Każdy znak wektora odczytaj według legendy właściwego raportu.','Dzwon, gwiazda, śnieżynka, choinka. Kod: 7294.']
]
const topics=s=>helpTopics.filter(([min])=>at(s,min))
return {fresh,restore,views,at,connect,send,tuned,receive,run,listing,path,complete,prompt,topics,pulses}
})()
if(typeof module!=='undefined')module.exports=Pole
