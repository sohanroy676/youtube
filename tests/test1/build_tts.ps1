Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
Function Await($WinRtTask, $ResultType) {
  $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
  $netTask = $asTask.Invoke($null, @($WinRtTask))
  $netTask.Wait(-1) | Out-Null
  $netTask.Result
}
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType=WindowsRuntime]
$null = [Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType=WindowsRuntime]

$synth = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$synth.Options.IncludeWordBoundaryMetadata = $true

$outDir = "c:\03_Projects\youtube\tests\test1\audio\segs"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

# Each segment specifies expressive SSML with pitch/rate contours, breaks, and distinct character voices!
$segments = @(
  @{
    id="s01"; start=0.04; maxEnd=2.55; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+24%' rate='1.22'>In this town,<break time='110ms'/> your neck <prosody pitch='+32%'>grows</prosody> every time you say <prosody pitch='+36%' rate='1.08'>no!</prosody></prosody></voice></speak>";
    display=@("In","this","town","your","neck","grows","every","time","you","say","NO")
  },
  @{
    id="s02a"; start=2.62; maxEnd=3.85; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+22%' rate='1.26'>Say it <prosody pitch='+34%'>once,</prosody><break time='90ms'/> a little longer.</prosody></voice></speak>";
    display=@("Say","it","once","a","little","longer")
  },
  @{
    id="s02b"; start=3.92; maxEnd=4.92; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+26%' rate='1.28'>Say it <prosody pitch='+38%' rate='1.12'>a lot!</prosody></prosody></voice></speak>";
    display=@("Say","it","a","lot")
  },
  @{
    id="s03a"; start=5.75; maxEnd=6.80; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+22%' rate='1.22'>Everyone says <prosody pitch='+32%'>no.</prosody></prosody></voice></speak>";
    display=@("Everyone","says","no")
  },
  @{
    id="s03b"; start=6.88; maxEnd=7.72; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+18%' rate='1.14'>Except <prosody pitch='+34%' rate='1.02'>me!</prosody></prosody></voice></speak>";
    display=@("Except","me")
  },
  @{
    id="s04"; start=7.80; maxEnd=10.72; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+22%' rate='1.28'>My teacher says <prosody pitch='+32%'>no</prosody> to every bathroom break.<break time='130ms'/> She <prosody pitch='+28%'>ducks</prosody> through doors now.</prosody></voice></speak>";
    display=@("My","teacher","says","no","to","every","bathroom","break","She","ducks","through","doors","now")
  },
  @{
    id="s05"; start=10.80; maxEnd=13.72; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+22%' rate='1.30'>Grandma said <prosody pitch='+30%'>no</prosody> to a phone call once.<break time='130ms'/> She talks to <prosody pitch='+34%'>birds</prosody> now.</prosody></voice></speak>";
    display=@("Grandma","said","no","to","a","phone","call","once","She","talks","to","birds","now")
  },
  @{
    id="s06"; start=13.80; maxEnd=17.28; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+22%' rate='1.24'>Mom says <prosody pitch='+30%'>no</prosody> to every sleepover.<break time='140ms'/> She can see <prosody pitch='+34%'>three towns</prosody> away.</prosody></voice></speak>";
    display=@("Mom","says","no","to","every","sleepover","She","can","see","three","towns","away")
  },
  @{
    id="s07"; start=17.36; maxEnd=20.48; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+20%' rate='1.24'>The mayor says <prosody pitch='+30%'>no</prosody> to everything.<break time='140ms'/> His head is in the <prosody pitch='+34%'>clouds!</prosody></prosody></voice></speak>";
    display=@("The","mayor","says","no","to","everything","His","head","is","in","the","clouds")
  },
  @{
    id="s08"; start=20.56; maxEnd=22.98; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+32%' rate='1.18'>Me?<break time='130ms'/></prosody><prosody pitch='+24%' rate='1.24'>Thirteen years,<break time='100ms'/> not <prosody pitch='+34%'>one</prosody> no!</prosody></voice></speak>";
    display=@("Me?","13","years","not","one","no")
  },
  @{
    id="s09a"; start=23.06; maxEnd=23.95; role="friend1";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Zira'><prosody pitch='+14%' rate='1.30'>Can I copy your <prosody pitch='+26%'>homework?</prosody></prosody></voice></speak>";
    display=@("Can","I","copy","your","homework?")
  },
  @{
    id="s09b"; start=23.98; maxEnd=24.38; role="mc_yes";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+34%' rate='1.18'>Yes!</prosody></voice></speak>";
    display=@("Yes!")
  },
  @{
    id="s09c"; start=24.42; maxEnd=25.24; role="friend2";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft David'><prosody pitch='+16%' rate='1.30'>Can I have your <prosody pitch='+28%'>fries?</prosody></prosody></voice></speak>";
    display=@("Can","I","have","your","fries?")
  },
  @{
    id="s09d"; start=25.27; maxEnd=25.68; role="mc_yes";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+36%' rate='1.18'>Yes!</prosody></voice></speak>";
    display=@("Yes!")
  },
  @{
    id="s10a"; start=25.75; maxEnd=27.08; role="mayor";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft David'><prosody pitch='-16%' rate='1.12'>Can you clean the old <prosody pitch='-8%'>factory?</prosody></prosody></voice></speak>";
    display=@("Can","you","clean","the","old","factory?")
  },
  @{
    id="s10b"; start=27.12; maxEnd=27.95; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+20%' rate='1.22'>the mayor said.</prosody></voice></speak>";
    display=@("the","mayor","said")
  },
  @{
    id="s11a"; start=28.05; maxEnd=28.62; role="mc_yes";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+36%' rate='1.10'>Yes!</prosody></voice></speak>";
    display=@("Yes!")
  },
  @{
    id="s11b"; start=28.65; maxEnd=29.45; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+22%' rate='1.16'>I said.</prosody></voice></speak>";
    display=@("I","said")
  },
  @{
    id="s12"; start=29.55; maxEnd=32.25; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+22%' rate='1.28'>Then one day,<break time='110ms'/> I got the <prosody pitch='+32%'>keys</prosody> to the old factory.</prosody></voice></speak>";
    display=@("Then","one","day","I","got","the","keys","to","the","old","factory")
  },
  @{
    id="s13"; start=32.32; maxEnd=34.18; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+22%' rate='1.28'>And inside,<break time='100ms'/> I found a <prosody pitch='+34%'>neck-shrinking</prosody> machine!</prosody></voice></speak>";
    display=@("And","inside","I","found","a","neck","shrinking","machine")
  },
  @{
    id="s14"; start=34.25; maxEnd=35.65; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+24%' rate='1.28'>One shrink,<break time='90ms'/> back to normal:</prosody></voice></speak>";
    display=@("One","shrink","back","to","normal")
  },
  @{
    id="s15"; start=35.75; maxEnd=37.25; role="mc_yes";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+32%' rate='1.14'>a thousand <prosody pitch='+38%'>dollars!</prosody></prosody></voice></speak>";
    display=@('$1,000')
  },
  @{
    id="s16"; start=37.40; maxEnd=39.15; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+24%' rate='1.34'>Ten minutes later,<break time='80ms'/> <prosody pitch='+34%'>thousands</prosody> were lined up outside!</prosody></voice></speak>";
    display=@("10","minutes","later","thousands","were","lined","up","outside")
  },
  @{
    id="s17"; start=39.20; maxEnd=40.35; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+26%' rate='1.22'>Even the <prosody pitch='+34%'>mayor!</prosody></prosody></voice></speak>";
    display=@("Even","the","mayor")
  },
  @{
    id="s18"; start=40.40; maxEnd=41.78; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+24%' rate='1.34'>The line went around the block <prosody pitch='+34%'>twice!</prosody></prosody></voice></speak>";
    display=@("The","line","went","around","the","block","twice")
  },
  @{
    id="s19"; start=41.85; maxEnd=44.55; role="mc_yes";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+28%' rate='1.24'>I made <prosody pitch='+38%'>millions!</prosody><break time='140ms'/> Richest kid in the <prosody pitch='+36%'>world!</prosody></prosody></voice></speak>";
    display=@("I","made","millions","Richest","kid","in","the","world")
  },
  @{
    id="s20"; start=44.65; maxEnd=45.82; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+26%' rate='1.34'>I bought a mansion,<break time='70ms'/> six cars,</prosody></voice></speak>";
    display=@("I","bought","a","mansion","six","cars")
  },
  @{
    id="s21"; start=45.86; maxEnd=46.78; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+30%' rate='1.24'>a helicopter,</prosody></voice></speak>";
    display=@("a","helicopter")
  },
  @{
    id="s22"; start=46.84; maxEnd=48.45; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+28%' rate='1.18'>a <prosody pitch='+36%'>private</prosody> island!</prosody></voice></speak>";
    display=@("a","private","island")
  },
  @{
    id="s23"; start=48.55; maxEnd=52.15; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+18%' rate='1.28'>Then my old <prosody pitch='+10%'>bully</prosody> showed up.<break time='130ms'/> Six years of taking my lunch money.</prosody></voice></speak>";
    display=@("Then","my","old","bully","showed","up","Six","years","of","taking","my","lunch","money")
  },
  @{
    id="s24a"; start=52.10; maxEnd=53.40; role="bully";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft David'><prosody pitch='-22%' rate='1.12'>Can I have all your <prosody pitch='-12%'>money?</prosody></prosody></voice></speak>";
    display=@("Can","I","have","all","your","money?")
  },
  @{
    id="s24b"; start=53.45; maxEnd=53.98; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+20%' rate='1.28'>he said.</prosody></voice></speak>";
    display=@("he","said")
  },
  @{
    id="s25a"; start=54.04; maxEnd=55.22; role="mc";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+18%' rate='1.34'>And for the first time in my life,</prosody></voice></speak>";
    display=@("And","for","the","first","time","in","my","life")
  },
  @{
    id="s25b"; start=55.26; maxEnd=55.90; role="mc_no";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+24%' rate='1.24'>I said<break time='100ms'/> <prosody pitch='+42%' rate='0.96'>NO!</prosody></prosody></voice></speak>";
    display=@("I","said","NO!")
  },
  @{
    id="s26"; start=56.25; maxEnd=57.40; role="mc_yes";
    ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='Microsoft Mark'><prosody pitch='+34%' rate='1.24'>I've never been <prosody pitch='+42%'>happier!</prosody></prosody></voice></speak>";
    display=@("I've","never","been","happier!")
  }
)

$manifest = @()
foreach ($seg in $segments) {
  $stream = Await ($synth.SynthesizeSsmlToStreamAsync($seg.ssml)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $sz = [int]$stream.Size
  $reader = New-Object Windows.Storage.Streams.DataReader($stream.GetInputStreamAt(0))
  $null = Await ($reader.LoadAsync($sz)) ([uint32])
  $bytes = New-Object byte[] $sz
  $reader.ReadBytes($bytes)
  $wavPath = Join-Path $outDir "$($seg.id).wav"
  [System.IO.File]::WriteAllBytes($wavPath, $bytes)
  $cues = @()
  if ($stream.TimedMetadataTracks.Count -gt 0) {
    foreach ($c in $stream.TimedMetadataTracks[0].Cues) {
      $cues += @{ word=$c.Text; t=[double]$c.StartTime.TotalSeconds }
    }
  }
  $manifest += @{
    id=$seg.id; start=$seg.start; maxEnd=$seg.maxEnd; role=$seg.role; wav=$wavPath;
    display=$seg.display; cues=$cues
  }
  $reader.Dispose()
  $stream.Dispose()
}
$manifest | ConvertTo-Json -Depth 6 | Set-Content -Encoding UTF8 "c:\03_Projects\youtube\tests\test1\audio\manifest.json"
Write-Host "Synthesized $($manifest.Count) expressive segments."
