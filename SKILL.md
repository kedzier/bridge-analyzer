---
name: bridge-analyzer
description: Twórz i sprawdzaj polskie analizy meczów brydżowych Po Makale z protokołów obu stołów i rozkładów PBN. Stosuj do raportów HTML z ocenami licytacji, rozgrywki, obrony i wistu, obliczeń DDS oraz odtwarzania lewa po lewie.
---

# Analiza meczu Po Makale

Wzorzec obowiązujący dla nowych raportów to [Po Makale – Kopernik Poznań](2026-12-11-match-po-makale-kopernik-poznan/index.html). Użyj kopii tego pliku jako szablonu. Starsze raporty mają mniej funkcji. Zachowaj samodzielny HTML po polsku, działający offline w przeglądarce z JS, oraz gotowy widok do czytania bez JS. Ścieżki poniżej są względem katalogu zawierającego ten skill i skrypt.

## Ustal wynik i perspektywę

1. Znajdź w wynikach organizatora sezon, kolejkę, mecz, oba segmenty i właściwą grupę rozdań. Dla tej edycji [wyników PLB](https://brydz.pl/wyniki/261023PLB/) identyfikator Po Makale wynosi 6. Datę sprawdź w [harmonogramie](https://brydz.pl/wp-content/uploads/Harmonogram.pdf) lub protokole meczu. Pole Date w PBN bywa wspólne dla całego sezonu.
2. Ustal dla każdego segmentu, kto grał przy którym stole i na której linii. Gospodarz, gość, otwarty i zamknięty to różne informacje. Sprawdź zmianę stron i ewentualne zmiany składu. Zachowaj odnośniki do protokołów. Z danych pobieraj tylko pola potrzebne do raportu.
3. Połącz rekordy protokołu z właściwym rozkładem po identyfikatorze rozdania i grupie. W Tournament Calculator odczytaj Scores, Board, ScoringGroup i odpowiadające ScoringGroups[group].Pbn. Numer widoczny dla gracza to BoardAsPlayed. Sprawdź kierunki na podstawie składu. W danych wzorcowych indeks rozgrywającego używa NSWE, miano CDHSN, kolor wistu CDHS, a wysokość karty 23456789TJQKA od zera. Zweryfikuj te mapowania na rzeczywistym zapisie przed użyciem w innej edycji.
4. Zachowaj wynik stolika jako zapis NS. Dla naszej pary WE odwróć znak, dla NS zachowaj. Dodaj oba wyniki z perspektywy drużyny i przelicz różnicę na IMP. Porównaj z oficjalnym protokołem, sumami segmentów, wynikiem meczu i VP. Wyjaśnij kary i korekty. Średnią administracyjną pokaż osobno z oficjalnymi IMP, bez fikcyjnego kontraktu i oceny. Porównuj z salą wyłącznie w tej samej grupie i na tych samych kartach.

## Przygotuj dane i policz DDS

Zapisz tablicę rozdań JSON zgodną z `const match` we wzorcu. Do odczytu istniejącej tablicy użyj np. `json.JSONDecoder().raw_decode(html.split("const match = ", 1)[1])[0]` w Pythonie. Nie wypisuj całej linii z osadzonym silnikiem.

- Pola rozdania to `board` (kolejno od 1), `cards`, `dealer`, `vul` (None, NS, EW, All), `imp`, `open`, `closed` i `comment`. Obróć ręce z PBN do N E S W. W cards pomiń prefiks N, oddziel ręce spacją, kolory ♠ ♥ ♦ ♣ kropką, pustkę zapisz pustym polem, dziesiątkę literą T.
- Stół zawiera np. `{"contract":"4D","declarer":"S","lead":"SK","result":"=","ns_score":130,"bid":null,"grade":1,"text":"…"}`. Stosuj NT, X, XX oraz wyniki =, +1, -2. Wpisz null dla braku gry i dostosuj opis przyczyny. Rozróżnij pas, wynik administracyjny i niepełny zapis. Brak wistu przy kontrakcie wymaga osobnego widoku bez oceny wistu i tabeli po nim. Nie podstawiaj karty.
- Jeśli PBN zawiera Ability, przekaż jego dane jako `allDD` z kluczami N, E, S, W. Zamień cyfry szesnastkowe na liczby 0–13. Wartości dla każdego rozgrywającego są w kolejności BA, ♠, ♥, ♦, ♣.

Z katalogu repozytorium wykonaj w Node.js 22 lub nowszym

```sh
node scripts/dds.cjs mecz.json > obliczone.json
```

[Skrypt](scripts/dds.cjs) używa osadzonego we wzorcu bridge-dds 1.4.0 ([bridge-dds-js](https://github.com/bookchris/bridge-dds-js), WebAssembly). Nie potrzebuje npm ani serwera. Korzystaj z zaufanej kopii wzorca, bo skrypt wykonuje kod workera. Sprawdza talię i legalność wistu, przelicza 20 pól DD, porównuje je z przekazanym allDD i uzupełnia seat, trump, dd, actual, leads oraz after. Przy błędzie sprawdź orientację rąk, grupę i źródło. Nie maskuj rozbieżności przez usunięcie allDD.

W przeglądarce zachowaj skrypt embedded, Web Worker z Blob, moduł WASM, informację o adaptacji i licencję. Obliczenia w tle korzystają z `SolveBoardPBN(pozycja, -1, 3, 1)`. Przekazuj wyłącznie pozostałe karty, pierwszego gracza bieżącej lewy i osobno karty niepełnej lewy. Miejsca mają kolejność NESW od 0, atuty SHDC od 0, BA ma indeks 4. Rozwiń maskę equals na wszystkie równoważne karty. Wynik DDS jest dla strony na ruchu. Dla obrońcy odejmij go od liczby lew pozostałych, w obu przypadkach dodaj lewy już wzięte przez rozgrywającego. Ignoruj spóźnione odpowiedzi po cofnięciu lub zmianie stołu.

## Oceń rozdanie

- Pisz konkretnie, z perspektywy Po Makale. Podaj kontrakt, rozgrywającego, wist, realizację i zapis na obu stołach. Wyjaśnij przyczynę zysku lub straty IMP. Oddziel ustalenia z protokołu od możliwej linii gry. Bez przebiegu licytacji lub lew nie przypisuj konkretnego ruchu graczowi. Uwzględnij ustalone konwencje pary.
- Stosuj osobne oceny licytacji i gry naszej pary. Indeksy 0–3 oznaczają kolejno bardzo dobrze, dobrze, błąd i duży błąd. Przy braku podstaw do osądu licytacji ustaw bid na null. Uwzględnij rozkład, siłę, uzgodnienie, założenia, opłacalność obrony i alternatywne kontrakty. Kontra przeciwnika lub wpadka sama nie dowodzi błędu. Porównaj koszt obrony np. na poziomie trzech z zapisem za możliwy kontrakt przeciwnika. Osobno oceń decyzję o podniesieniu do czterech.
- Pokaż pełne DD i przy każdym stole tabelę „Jak pierwszy wist wpłynął na możliwe kontrakty”. Zachowaj tego samego rozgrywającego i tę samą kartę w pięciu mianach. Pierwszy wiersz to minimum po legalnych wistach, drugi to wynik po zapisanej karcie. Wyróżnij faktyczne miano. W jego kolumnie policz różnicę after − dd. Zero oznacza dobry, optymalny wist, dodatnia różnica oznacza błąd. Wskaż liczbę oddanych lew, ewentualne wypuszczenie kontraktu i najlepsze alternatywy.
- Porównuj wynik dalszej gry z limitem po wiście. Zachowaj funkcje leadAssessment, defenseGrade, assess i renderSummary ze wzorca. Wist wlicz do obrony jeden raz. Przypisz błąd właściwej stronie. Strata jednej lewy oznacza błąd, utrata lub wypuszczenie kontraktu albo strata co najmniej dwóch lew oznacza duży błąd. Odróżniaj ocenę przy widnych kartach od trudności znalezienia zagrania przy stole.
- Zapisane odtworzenie uwzględnia też błędy później wyrównane przez rywali. Przy częściowym zapisie zachowaj wnioski wynikające z protokołu i nie dopisuj przebiegu brakujących lew. Inny wist albo pełny zapis z innym wynikiem traktuj jako wariant ćwiczeniowy bez wpływu na ocenę meczu. Sprawdź, czy podsumowanie par i ocena rozdania aktualizują się po zapisie i jego usunięciu.

## Zbuduj i sprawdź raport

1. Podmień w kopii tytuł, ligę, składy, źródła, wynik i segmenty, wprowadzenie, match, pairs, nazwy w opisach i nazwę eksportu. Dopasuj pmScore, declaring i długość segmentów. Sprawdź wyjątki ze wzorca, zwłaszcza średnią w rozdaniu 12. Użyj unikalnych matchKey i storagePrefix dla meczu, oddziel odtworzenia według rozdania i stołu. W publikowanej wersji zacznij od pustego backup. Przy osadzaniu JSON koduj znak mniejszości jako ucieczkę Unicode, a teksty z protokołu bezpiecznie wstawiaj do HTML.
2. Pokaż spis rozdań z bilansem, podsumowanie ocen par, rozkład N u góry, E po prawej, S na dole i W po lewej. Przed pierwszą analizą zapytaj o miejsca tylko naszej drużyny. Pamiętaj je dla kolejnych rozdań, umożliw zmianę i pokaż imiona przy rękach. Po zmianie składu zachowaj właściwe przypisania dla każdego segmentu.
3. Zachowaj przycisk „Analizuj lewa po lewie”, legalne dokładanie do koloru, ocenę każdej legalnej karty jako liczba lew rozgrywającego minus 6 i wysokość kontraktu, karty przy graczu, liczniki NS/WE, status, historię, cofanie i zapis w dowolnym momencie. Sprawdź wznowienie po odświeżeniu i eksport samodzielnej kopii. localStorage jest związany z przeglądarką i adresem witryny.
4. Wygeneruj na nowo statyczne #readable i #totals z tych samych danych. W czystym profilu uruchom renderSummary(), wstaw wynik readingView() do #readable i przenieś zawartość obu elementów do źródłowego szablonu. Nie zapisuj całego aktywnego DOM z klasą interactive. Przy wyłączonym JS sprawdź wszystkie rozdania, ręce i stoły. Podgląd w Plikach iPhone’a może pokazywać tylko ten widok. Interakcję testuj po HTTPS w przeglądarce i lokalnie z wyłączoną siecią.
5. Zweryfikuj każde rozdanie, w tym obie linie, znaki zapisów, DD, wisty, oceny i sumy. W teście pełnej rozgrywki maksimum ocen legalnych kart po stronie rozgrywającego lub minimum po stronie obrony ma zachować dotychczasowy limit. Po 52 kartach licznik rozgrywającego musi się z nim zgadzać. Sprawdź cofanie na granicy lew, zmianę stołu, zapis częściowy, odrębność meczów i szerokości 320, 390 oraz 1280 px.
6. Przy publikacji użyj katalogu `RRRR-MM-DD-match-po-makale-przeciwnik/index.html` z małymi literami ASCII i myślnikami. Dla turnieju użyj `RRRR-MM-DD-tournament/`. Dodaj względny link powrotny, wpis na stronie głównej od najnowszego oraz popraw liczbę meczów i rozdań. Po zleconym wdrożeniu sprawdź publiczne linki oraz uruchomienie workera. Zachowaj lokalnie materiały robocze i prywatne eksporty.
