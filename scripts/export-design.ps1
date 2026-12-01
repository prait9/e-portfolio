$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$destination = Join-Path $root 'design'
New-Item -ItemType Directory -Force $destination | Out-Null
$script:svg = New-Object Text.StringBuilder
function Add([string]$value) { [void]$script:svg.AppendLine($value) }
function Escape([string]$value) { [Security.SecurityElement]::Escape($value) }
function Text($x,$y,$value,$size=18,$color='#333333',$weight=400,$font='Arial') {
    Add ('<text x="{0}" y="{1}" font-family="{6}" font-size="{2}" fill="{3}" font-weight="{4}">{5}</text>' -f $x,$y,$size,$color,$weight,(Escape $value),$font)
}
function Box($x,$y,$width,$height,$fill='#f0f0f0',$radius=10,$stroke='#cccccc') {
    Add ('<rect x="{0}" y="{1}" width="{2}" height="{3}" rx="{5}" fill="{4}" stroke="{6}"/>' -f $x,$y,$width,$height,$fill,$radius,$stroke)
}
function Line($x,$y,$width,$color='#dddddd') { Add ('<path d="M{0} {1}h{2}" fill="none" stroke="{3}"/>' -f $x,$y,$width,$color) }
function Bars($x,$y,$width,$count=3) { for($i=0;$i -lt $count;$i++){ $w=$width;if($i -eq $count-1){$w=[int]($width*.72)};Box $x ($y+$i*20) $w 7 '#dddddd' 3 '#dddddd' } }
function Begin($width,$height,$title) {
    $script:svg = New-Object Text.StringBuilder
    Add ('<svg xmlns="http://www.w3.org/2000/svg" width="{0}" height="{1}" viewBox="0 0 {0} {1}" role="img"><title>{2}</title>' -f $width,$height,(Escape $title))
    Box 0 0 $width $height '#e8eaed' 0 '#e8eaed'
}
function Save($name) { Add '</svg>';[IO.File]::WriteAllText((Join-Path $destination $name),$script:svg.ToString(),(New-Object Text.UTF8Encoding($false))) }

Begin 2200 3350 'Prait Kirilo portfoolio: lo-fi kavand'
Text 60 70 'PRAIT KIRILO / LO-FI KAVAND' 32 '#222222' 700
Text 60 108 'Praeguse portfoolio struktuur · arvuti, telefon ja kontaktivorm' 18 '#666666'
Text 60 152 'ARVUTIVAADE / 1280 px' 14 '#666666' 700
Box 60 175 1280 3090 '#ffffff' 0 '#bbbbbb'
Add '<g id="Desktop-navigation">'
Text 105 225 'Prait Kirilo' 22 '#222222' 700
Box 280 197 155 40 '#fafafa' 20
Text 296 223 'Võta ühendust' 15
Text 725 223 'Tutvustus    Projektid    Oskused    Kogemused' 16
Box 1240 197 44 44 '#eeeeee' 22
Text 1252 226 '☼' 23
Line 105 260 1190
Add '</g><g id="Desktop-introduction">'
Text 110 380 'Prait Kirilo' 64 '#222222' 700
Text 110 430 'Tarkvaraarenduse õpilane.' 22
Text 110 465 'Veebilahendused ja küberturve.' 22
Bars 110 500 535 3
Text 110 595 'KEELEOSKUS' 13 '#666666' 700
Text 110 630 'Eesti keel     Inglise keel B2     Vene keel A1' 17
Box 110 660 140 32; Text 122 681 'Veebiarendus' 14
Box 265 660 155 32; Text 277 681 'Küberturve ja CTF' 14
Box 435 660 155 32; Text 447 681 'React ja JavaScript' 14
Add '<circle cx="1060" cy="490" r="155" fill="#eeeeee" stroke="#bbbbbb"/><circle cx="1060" cy="460" r="43" fill="#cccccc"/><path d="M975 565a85 85 0 0 1 170 0" fill="#cccccc"/>'
Text 1015 600 'Foto ala' 16 '#777777'
Line 105 785 1190
Add '</g><g id="Desktop-projects">'
Text 110 830 '01 / VALIK MINU TÖÖDEST' 13 '#777777' 700
Text 110 878 'Projektid ja katsetused' 36 '#222222' 600
$titles=@('Testide ja eksamite platvorm','Scrum-tiimiprojekt Leedus','Veebilehtedest 2D-mänguni')
for($i=0;$i -lt 3;$i++){
 $x=110+$i*400;Box $x 920 375 390 '#ffffff'
 Box ($x+1) 921 373 180 '#eeeeee' 8
 Add ('<path d="M{0} 1080l110-120 80 70 90-85" fill="none" stroke="#bbbbbb" stroke-width="2"/>' -f ($x+35))
 Text ($x+18) 1135 $titles[$i] 19 '#333333' 600
 Bars ($x+18) 1160 325 2
 Text ($x+18) 1245 'Tehnoloogiad · projekti aasta' 13 '#777777'
 Text ($x+18) 1283 '+ Minu panus ja kirjeldus' 14
}
Line 105 1370 1190
Add '</g><g id="Desktop-skills">'
Text 110 1415 '02 / MINU TÖÖRIISTAKAST' 13 '#777777' 700
Text 110 1463 'Oskused ja tehnoloogiad' 36 '#222222' 600
$skills=@('Ghidra','HTML','CSS','JavaScript','TypeScript','React','Bootstrap','Python','Bash','PHP','MySQL','Linux','Jira','OpenProject','Trello','Lua','Git','GitHub')
for($i=0;$i -lt $skills.Count;$i++){
 $x=110+($i%9)*132;$y=1500+[Math]::Floor($i/9)*130
 Box $x $y 116 112 '#fafafa'
 Box ($x+40) ($y+18) 36 36 '#dddddd' 6
 Text ($x+10) ($y+91) $skills[$i] 12
}
Text 110 1795 'Praktilised oskused' 20 '#333333' 600
foreach($entry in @(@(110,'Arendus','Phaser ja 2D-mängud'),@(510,'Küberturve','Veebiturve, CTF ja pöördprojekteerimine'),@(910,'Koostöö','Scrum, Agile ja rahvusvaheline tiim'))){Text $entry[0] 1840 $entry[1] 18 '#333333' 600;Text $entry[0] 1875 $entry[2] 14 '#777777'}
Text 110 1920 'Taust: õrn, pidevalt paremale liikuv OpenAI motiiv.' 13 '#888888'
Line 105 1970 1190
Add '</g><g id="Desktop-experience">'
Text 110 2015 '03 / MINU SENINE TEEKOND' 13 '#777777' 700
Text 110 2065 'Kogemused ja haridus' 36 '#222222' 600
Box 110 2110 545 570 '#fafafa'
Text 135 2155 'TÖÖKOGEMUS' 13 '#777777' 700
Text 135 2200 'Veebiarenduse praktikant' 27 '#333333' 600
Text 135 2238 'Prominion OÜ · Tallinn' 20
Text 135 2270 '27.04.2026 – praeguseni' 15 '#777777'
for($i=0;$i -lt 6;$i++){Text 135 (2320+$i*47) '•' 18;Bars 155 (2310+$i*47) 440 1}
$experiences=@('Tarkvaraarendus · Tartu Rakenduslik Kolledž','Rahvusvaheline Scrum-projekt','Testide ja eksamite veebiplatvorm','Küberturbe õpingud ja võistlused','Põhiharidus · Saue Kool')
for($i=0;$i -lt 5;$i++){ $y=2120+$i*116;Line 700 $y 585;Text 705 ($y+32) @('2024–2028','2025','2025','2024–2026','2015–2024')[$i] 13 '#777777';Text 815 ($y+32) $experiences[$i] 17 '#333333' 600;Bars 815 ($y+55) 430 2 }
Add '</g><g id="Desktop-interests">'
Box 110 2760 1175 245 '#f2f2f2'
Text 135 2802 '04 / HUVID JA MUUD OSKUSED' 13 '#777777' 700
Text 135 2850 'Küberturve ja koostöö.' 30 '#333333' 600
Bars 135 2880 480 3
Text 735 2845 'CyberBattle 2025 · finalist' 17
Text 735 2890 'Säkerhetssm · 2. koht' 17
Text 735 2935 'MagicCTF · 1. koht' 17
Add '</g><g id="Desktop-footer">'
Line 105 3090 1190
Text 110 3200 '© 2026 Prait Kirilo' 13 '#777777'
Text 625 3200 'Tagasi üles' 13 '#777777'
Text 1090 3155 '+372 5688 7456' 14 '#777777'
Box 1010 3176 24 24 '#aaaaaa' 3;Text 1014 3194 'in' 15 '#ffffff' 700
Text 1045 3197 'prait.kirilo@gmail.com' 14 '#777777'
Add '</g>'

Text 1440 152 'TELEFONIVAADE / 390 px' 14 '#666666' 700
Box 1440 175 390 2070 '#ffffff' 0 '#bbbbbb'
Text 1460 220 'Prait Kirilo' 17 '#333333' 700
Box 1580 195 115 36 '#eeeeee' 18;Text 1590 218 'Võta ühendust' 12
Text 1710 220 '☰    ☼' 20
Line 1460 245 350
Text 1465 315 'Prait Kirilo' 42 '#333333' 700
Bars 1465 350 330 3
Text 1465 440 'KEELEOSKUS' 12 '#777777' 700
Text 1465 475 'Eesti · Inglise B2 · Vene A1' 15
Add '<circle cx="1635" cy="630" r="105" fill="#eeeeee" stroke="#bbbbbb"/>'
Text 1600 638 'Foto ala' 17 '#777777'
Line 1460 775 350
Text 1465 825 'Projektid ja katsetused' 25 '#333333' 600
for($i=0;$i -lt 3;$i++){$y=855+$i*175;Box 1465 $y 340 155 '#fafafa';Box 1466 ($y+1) 338 75 '#eeeeee';Text 1480 ($y+105) $titles[$i] 15 '#333333' 600;Bars 1480 ($y+124) 285 1}
Text 1465 1445 'Oskused ja tehnoloogiad' 24 '#333333' 600
for($i=0;$i -lt 9;$i++){$x=1465+($i%3)*117;$y=1470+[Math]::Floor($i/3)*90;Box $x $y 106 78 '#fafafa';Box ($x+38) ($y+12) 30 30 '#dddddd' 5;Text ($x+8) ($y+65) $skills[$i] 11}
Text 1465 1780 '+ ülejäänud oskused ja praktilised rühmad' 12 '#777777'
Text 1465 1840 'Kogemused ja haridus' 25 '#333333' 600
Box 1465 1865 340 130 '#fafafa';Text 1480 1900 'Prominion OÜ' 20 '#333333' 600;Bars 1480 1925 290 2
Text 1465 2035 'Haridus ja projektid üksteise all' 15
Text 1465 2100 'Huvid ja muud oskused' 22 '#333333' 600
Line 1465 2160 340
Text 1465 2200 '© Prait Kirilo    Kontaktid    Üles' 13 '#777777'
Text 1440 2290 'KONTAKTI HÜPIKAKEN' 14 '#666666' 700
Box 1440 2320 620 800 '#ffffff' 20
Text 1475 2370 'KIRJUTA MULLE' 13 '#777777' 700
Text 2010 2373 '×' 28
Text 1475 2420 'Võtame ühendust.' 32 '#333333' 600
Text 1475 2470 'Sinu e-posti aadress' 15;Box 1475 2485 550 52 '#fafafa'
Text 1475 2575 'Pealkiri' 15;Box 1475 2590 550 52 '#fafafa'
Text 1475 2680 'Sõnum' 15;Box 1475 2695 550 135 '#fafafa'
Box 1475 2860 550 50 '#dddddd' 25;Text 1680 2892 'Saada sõnum' 18
Line 1475 2950 550
Text 1475 2990 'E-post · Telefon · LinkedIn' 17
Text 1440 3180 'Märkused' 18 '#333333' 700
Text 1440 3215 'Halltoonid näitavad struktuuri, mitte lõplikke värve.' 15 '#666666'
Text 1440 3245 'Telefonivaade on kompaktne struktuurikavand.' 15 '#666666'
Text 1440 3275 'Animatsioonid ja saatmine on kirjeldatud, mitte käivitatavad.' 15 '#666666'
Save 'prait-kirilo-lofi.svg'

Begin 1600 2700 'Prait Kirilo portfoolio stiiliraamat'
Text 60 75 'PRAIT KIRILO / STIILIRAAMAT' 34 '#182c3d' 700 'Manrope'
Text 60 115 'Praeguse veebilehe kujundusreeglid ja komponendid' 18 '#536878' 400 'DM Sans'
Text 60 185 '01 / VÄRVID' 16 '#536878' 700
$labels=@('Taust','Põhitekst','Abitekst','Aktsent','Ääris','Pind','Pehme pind','Helendus')
$light=@('#f4f7f9','#182c3d','#536878','#087865','#cbd9df','#ffffff','#e7eff2','#bce9da')
$dark=@('#0b1420','#e7f0f7','#a2b6c7','#68e1bc','#293b4c','#111f2e','#172b39','#1d5148')
Text 60 225 'Hele teema' 22 '#182c3d' 600
for($i=0;$i -lt 8;$i++){$x=60+$i*185;Box $x 250 165 95 $light[$i] 10 '#cbd9df';Text $x 375 $labels[$i] 15 '#182c3d' 600;Text $x 400 $light[$i] 14 '#536878'}
Box 40 435 1520 245 '#0b1420' 16 '#293b4c'
Text 60 477 'Tume teema' 22 '#e7f0f7' 600
for($i=0;$i -lt 8;$i++){$x=60+$i*185;Box $x 500 165 90 $dark[$i] 10 '#293b4c';Text $x 620 $labels[$i] 15 '#e7f0f7' 600;Text $x 647 $dark[$i] 14 '#a2b6c7'}
Text 60 750 '02 / TÜPOGRAAFIA' 16 '#536878' 700
Text 60 810 'Manrope' 44 '#182c3d' 600 'Manrope'
Text 60 850 'Pealkirjad ja nimi · kaalud 500 / 600 / 800' 17 '#536878'
Text 800 810 'DM Sans' 38 '#182c3d' 400 'DM Sans'
Text 800 850 'Sisutekst ja kasutajaliides · kaalud 400 / 500 / 600' 17 '#536878'
Text 60 955 'Prait Kirilo' 72 '#182c3d' 500 'Manrope'
Text 800 925 'H1 / 44–72 px · reavahe 1.08' 17 '#536878'
Text 60 1030 'Oskused ja tehnoloogiad' 37 '#182c3d' 500 'Manrope'
Text 800 1025 'H2 / 37 px · Manrope 500' 17 '#536878'
Text 60 1090 'Veebiarenduse praktikant' 24 '#182c3d' 600 'Manrope'
Text 800 1085 'H3 / 17–24 px vastavalt komponendile' 17 '#536878'
Text 60 1145 'Loon praktilisi veebilahendusi ja naudin meeskonnatööd.' 16 '#536878' 400 'DM Sans'
Text 800 1145 'Sisutekst / 16 px · reavahe 1.8' 17 '#536878'
Text 60 1190 '02 / MINU TÖÖRIISTAKAST' 11 '#536878' 700 'DM Sans'
Text 800 1190 'Jaotise silt / 11 px · suurtähed · tähevahe 1.7 px' 17 '#536878'
Line 60 1235 1480 '#cbd9df'
Text 60 1295 '03 / KOMPONENDID JA OLEKUD' 16 '#536878' 700
Box 60 1340 245 54 '#087865' 27 '#087865';Text 105 1374 'Saada sõnum' 16 '#f4f7f9' 600 'DM Sans'
Box 340 1340 220 54 '#ffffff' 27 '#182c3d';Text 373 1374 'Võta ühendust' 16 '#182c3d' 500 'DM Sans'
Text 60 1430 'Põhinupp / roheline' 14 '#536878';Text 340 1430 'Kontaktivorm / äärisega nupp' 14 '#536878'
Box 640 1340 112 112 '#ffffff' 12 '#cbd9df';Box 676 1360 40 40 '#087865' 6 '#087865';Text 665 1430 'Tehnoloogia' 12 '#182c3d'
Box 790 1340 112 112 '#ffffff' 12 '#cbd9df';Box 823 1357 46 46 '#087865' 7 '#087865';Text 815 1430 'Tehnoloogia' 12 '#182c3d'
Text 640 1484 'Logo: 48 px → hover 55 px (1.15×), 0.2 s' 14 '#536878'
Box 1020 1340 44 44 '#ffffff' 22 '#cbd9df';Text 1031 1370 '☼' 24 '#087865'
Box 1090 1340 44 44 '#111f2e' 22 '#293b4c';Text 1100 1370 '☾' 24 '#68e1bc'
Text 1020 1430 'Teemalüliti / 44 × 44 px' 14 '#536878'
Box 60 1530 650 165 '#ffffff' 14 '#cbd9df'
Text 85 1565 'Sinu e-posti aadress' 12 '#182c3d' 600 'DM Sans'
Box 85 1580 600 52 '#f4f7f9' 9 '#cbd9df';Text 102 1612 'sinu.nimi@gmail.com' 14 '#536878' 400 'DM Sans'
Text 85 1668 'Väli: 14 px tekst · 12/14 px siseruum · fookus 2 px roheline' 13 '#536878'
Box 790 1530 710 165 '#0b1420' 14 '#293b4c'
Text 815 1565 'Sinu e-posti aadress' 12 '#e7f0f7' 600 'DM Sans'
Box 815 1580 660 52 '#0b1420' 9 '#68e1bc';Text 832 1612 'sinu.nimi@gmail.com' 14 '#a2b6c7' 400 'DM Sans'
Text 815 1668 'Tume väljakujundus / sama struktuur' 13 '#a2b6c7'
Text 60 1760 '04 / PAIGUTUS JA MÕÕDUD' 16 '#536878' 700
$spaces=@(8,12,16,24,32,48,74)
for($i=0;$i -lt $spaces.Count;$i++){$x=60+$i*210;Box $x 1800 ([Math]::Max(8,$spaces[$i]*2)) 30 '#087865' 2 '#087865';Text $x 1860 ($spaces[$i].ToString()+' px') 17 '#182c3d'}
Text 60 1920 'Lehe maksimaalne laius 1280 px · küljeruum 6% · jaotiste püstine ruum 74 px' 18 '#536878'
Text 60 1960 'Projektid: 3 veergu · kogemus: 2 veergu · oskused: suurel ekraanil 9 veergu' 18 '#536878'
Text 60 2000 'Telefonis: projektid ja kogemus ühes veerus · oskused 3 veerus' 18 '#536878'
Text 60 2040 'Ümardused: logokaart 12 px · projektikaart 14 px · hüpikaken 20 px · nupp 999 px' 18 '#536878'
Line 60 2085 1480 '#cbd9df'
Text 60 2140 '05 / LIIKUMINE JA LIGIPÄÄSETAVUS' 16 '#536878' 700
Text 60 2190 '• Oskuste ja LinkedIni logo: hover scale(1.15), kestus 0.2 sekundit.' 18 '#182c3d'
Text 60 2230 '• OpenAI taust ainult oskustes: läbipaistvus 4.5% / 5.5%, paremale, 24 s, katkematu kordus.' 18 '#182c3d'
Text 60 2270 '• Projektikaart: hover tõstab 5 px ja muudab äärise roheliseks.' 18 '#182c3d'
Text 60 2310 '• Vähendatud liikumise eelistusel on animatsioonid peatatud.' 18 '#182c3d'
Text 60 2350 '• Fookus: nähtav roheline kontuur. Hüpikaken: sulgemine nupu ja Escape-klahviga.' 18 '#182c3d'
Text 60 2435 '06 / FIGMASSE IMPORTIMINE' 16 '#536878' 700
Text 60 2480 'Lohista SVG Figma disainilehele. Tekstid ja kujundid jäävad muudetavaks.' 18 '#182c3d'
Text 60 2520 'Paigalda Manrope ja DM Sans, et kirjatüübid vastaksid veebilehele.' 18 '#182c3d'
Text 60 2560 'SVG ei sisalda Figma Auto Layouti, komponente, muutujaid ega töötavat prototüüpi.' 18 '#536878'
Text 60 2620 'Allikas: index.html, styles.css ja theme.css · 18.11.2026' 14 '#536878'
Save 'prait-kirilo-stiiliraamat.svg'
Write-Output 'Created editable SVG wireframes and style guide.'
