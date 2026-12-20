# Decision Board

İstifadəçinin bir sual yaradıb, ona seçimlər əlavə etdiyi, seçim etdiyi və nəticəni vizual olaraq gördüyü responsive veb tətbiq. Bu layihə **NV ProjectLab — Frontend Development (NVPL-FE-01)** qəbul tapşırığı çərçivəsində hazırlanmışdır.

## İstifadə olunan texnologiyalar
* **HTML5** — Semantik struktur
* **CSS3** — CSS dəyişənləri (`:root`), Grid/Flexbox, qaranlıq/aydınlıq rejim və responsive dizayn (`375px` mobil və `1280px` masaüstü)
* **Vanilla JavaScript (ES6+)** — DOM idarəetməsi, hadisə (event) məntiqi və `localStorage` ilə məlumatların saxlanması

## Əsas və əlavə funksiyalar
* Yeni qərar (sual) yaratmaq, redaktə etmək və silmək
* Hər qərara yeni seçimlər əlavə etmək və silmək
* Seçimlər arasında keçid etmək və nəticəni faiz/progress bar ilə vizual göstərmək
* **Validasiya və Empty State:** Boş və ya təkrarlanan seçimlərin qarşısı alınır; qərar olmadıqda xüsusi boş ekran göstərilir
* **Qaranlıq/Aydınlıq rejim (Dark Mode):** İstifadəçinin seçdiyi tema `localStorage`-də qorunur
* **Davamlılıq (`localStorage`):** Səhifə yeniləndikdə bütün qərarlar, seçimlər və nəticələr saxlanılır

## Düşünmə hissəsi: Təkrar klik problemi necə həll olunub?
**Sual:** *İstifadəçi eyni seçimə bir neçə dəfə klik edərsə, nəticənin səhv hesablanmaması üçün bunu necə idarə edərdiniz?*

**Həll (Idempotent State İdarəetməsi):**
1. Hər klikdə sadəcə səs sayğacını (`count++`) artırmaq əvəzinə, hər qərar obyektində tək bir aktiv **`selectedOptionId`** saxlanılır.
2. İstifadəçi artıq seçilmiş olan eyni seçimə (`decision.selectedOptionId === optionId`) yenidən klik etdikdə `selectOption()` funksiyası heç bir dəyişiklik etmədən erkən qayıdır (`return`). Bu yanaşma əməliyyatı *idempotent* edir — eyni seçimə 1 dəfə də, 10 dəfə də klik olunsa, nəticə (100% / aktiv seçim) dəyişmir və səhv hesablanma baş vermir.
3. Əgər gələcəkdə çoxistifadəçili səsvermə sistemi əlavə olunarsa, bu məntiq hər istifadəçi üçün unikal `userId` və backend tərəfində `UNIQUE(decision_id, user_id)` məhdudiyyəti ilə genişləndirilə bilər.

## Layihəni işə salmaq
Bu layihə əlavə paket və ya backend tələb etmir:
1. Repozitoriyanı klonlayın və ya faylları yükləyin:
   ```bash
   git clone [https://github.com/gulya-rasulova/Decision-board.git](https://github.com/gulya-rasulova/Decision-board.git)
