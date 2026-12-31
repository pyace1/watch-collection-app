/* Translations. Add a language by copying the "en" block and translating it. */
var I18N = {
  en: {
    app_title: 'Watch Collection',
    tab_own: 'Collection', tab_wish: 'Wishlist', tab_stats: 'Stats', tab_settings: 'Settings',
    untitled: 'Untitled watch',
    search_ph: 'Search all fields...',
    sort_new: 'Newest', sort_brand: 'Name A-Z', sort_year: 'Year', sort_price_desc: 'Price: high to low', sort_price_asc: 'Price: low to high', sort_size: 'Size',
    add: 'Add watch', compare: 'Compare', max_compare: 'You can compare up to 4 watches',
    empty_own: 'Your collection is empty. Tap "Add watch" to add the first one.',
    empty_wish: 'Your wishlist is empty. Add the watches you are hunting for.',
    nothing_found: 'Nothing found.',
    close: 'Close', edit: 'Edit', delete: 'Delete', deleted: 'Deleted',
    confirm_delete: 'Delete this watch? This cannot be undone.',
    got_it: 'I got it', paid_prompt: 'Price paid (leave empty if unknown):',
    photos: 'Photos', add_photos: 'Add photos', main_photo: 'Main photo', remove: 'Remove',
    save: 'Save', saved: 'Saved', need_name: 'Enter at least a brand, model or reference.',
    notes: 'Notes', best: 'Best',
    f_brand: 'Brand', f_model: 'Model', f_ref: 'Reference', f_caliber: 'Caliber',
    f_movement: 'Movement', f_year: 'Year', f_diameter: 'Case diameter', f_thickness: 'Thickness',
    f_lug: 'Lug width', f_wr: 'Water resistance', f_material: 'Case material', f_condition: 'Condition',
    f_service: 'Service history', f_bought: 'Date bought', f_paid: 'Price paid',
    f_value: 'Estimated value', f_target: 'Target price',
    o_quartz: 'Quartz', o_automatic: 'Automatic', o_manual: 'Manual wind', o_other: 'Other',
    o_new: 'New', o_mint: 'Mint', o_good: 'Good', o_fair: 'Fair', o_project: 'Project / for parts',
    prices: 'Prices seen',
    no_prices: 'No prices logged yet. Check the sites below and log what you find.',
    p_low: 'Lowest', p_avg: 'Average', p_high: 'Highest',
    under_target: 'A price at or under your target exists!',
    over_target: 'Lowest price is above your target by',
    add_price: 'Log price', price_amount: 'Price', price_url: 'Link (optional)',
    need_amount: 'Enter a price.', other: 'Other', link: 'link',
    search_title: 'Search the market',
    search_hint: 'One tap opens the search on each site. "Sold" shows what watches really sold for. Log the best prices above to compare and track them.',
    open_all: 'Open all searches',
    popup_hint: 'Your browser blocked some tabs. Allow pop-ups for this site, or open the links one by one.',
    g_sold: 'Sold prices (real market value)', g_used: 'Second-hand and auctions', g_new: 'New / shops',
    st_count: 'Watches owned', st_wish: 'On wishlist', st_paid: 'Total paid', st_value: 'Estimated value',
    st_gain: 'Difference', st_avg_d: 'Average size', st_targets: 'Wishlist targets',
    st_brands: 'By brand', st_movements: 'By movement',
    s_general: 'General', s_language: 'Language', lang_auto: 'Automatic',
    s_theme: 'Theme', theme_auto: 'Automatic', theme_dark: 'Dark', theme_light: 'Light',
    s_currency: 'Main currency', s_rates: 'Exchange rates',
    s_rates_hint: 'Used to compare prices in different currencies. They are approximate: edit them when needed.',
    s_sites: 'Search sites', s_data: 'Your data',
    export_json: 'Backup (JSON, with photos)', export_csv: 'Export CSV (spreadsheet)',
    import_json: 'Restore from backup', imported: 'Imported', import_bad: 'That file could not be read.',
    import_confirm: 'Import {n} watches? Watches with the same ID are overwritten.',
    s_delete_all: 'Delete everything',
    delete_all_confirm: 'Delete ALL watches and photos on this device? This cannot be undone.',
    s_install: 'Install the app',
    s_install_ios: 'On iPhone: tap Share, then "Add to Home Screen". On desktop Chrome or Edge: use the install icon in the address bar.',
    s_privacy: 'Private by design: everything is stored only on this device, in the browser. No account, no server, no ads. Make a backup regularly, because clearing browser data deletes your collection.'
  },
  sr: {
    app_title: 'Zbirka satova',
    tab_own: 'Zbirka', tab_wish: 'Lista želja', tab_stats: 'Statistika', tab_settings: 'Podešavanja',
    untitled: 'Sat bez naziva',
    search_ph: 'Pretraga po svim poljima...',
    sort_new: 'Najnoviji', sort_brand: 'Naziv A-Š', sort_year: 'Godina', sort_price_desc: 'Cena: od najviše', sort_price_asc: 'Cena: od najniže', sort_size: 'Veličina',
    add: 'Dodaj sat', compare: 'Uporedi', max_compare: 'Možeš da uporediš najviše 4 sata',
    empty_own: 'Zbirka je prazna. Dodirni "Dodaj sat" da dodaš prvi.',
    empty_wish: 'Lista želja je prazna. Dodaj satove koje tražiš.',
    nothing_found: 'Ništa nije pronađeno.',
    close: 'Zatvori', edit: 'Izmeni', delete: 'Obriši', deleted: 'Obrisano',
    confirm_delete: 'Obrisati ovaj sat? Ovo se ne može poništiti.',
    got_it: 'Kupio sam ga', paid_prompt: 'Plaćena cena (ostavi prazno ako ne znaš):',
    photos: 'Slike', add_photos: 'Dodaj slike', main_photo: 'Glavna slika', remove: 'Ukloni',
    save: 'Sačuvaj', saved: 'Sačuvano', need_name: 'Unesi bar marku, model ili referencu.',
    notes: 'Beleške', best: 'Najbolja',
    f_brand: 'Marka', f_model: 'Model', f_ref: 'Referenca', f_caliber: 'Kaliber',
    f_movement: 'Mehanizam', f_year: 'Godina', f_diameter: 'Prečnik kućišta', f_thickness: 'Debljina',
    f_lug: 'Širina ušica', f_wr: 'Vodootpornost', f_material: 'Materijal kućišta', f_condition: 'Stanje',
    f_service: 'Istorija servisa', f_bought: 'Datum kupovine', f_paid: 'Plaćena cena',
    f_value: 'Procenjena vrednost', f_target: 'Ciljna cena',
    o_quartz: 'Kvarc', o_automatic: 'Automatik', o_manual: 'Ručno navijanje', o_other: 'Drugo',
    o_new: 'Nov', o_mint: 'Kao nov', o_good: 'Dobro', o_fair: 'Zadovoljavajuće', o_project: 'Projekat / za delove',
    prices: 'Viđene cene',
    no_prices: 'Još nema upisanih cena. Pogledaj sajtove ispod i upiši šta nađeš.',
    p_low: 'Najniža', p_avg: 'Prosek', p_high: 'Najviša',
    under_target: 'Postoji cena na ili ispod tvoje ciljne!',
    over_target: 'Najniža cena je iznad ciljne za',
    add_price: 'Upiši cenu', price_amount: 'Cena', price_url: 'Link (nije obavezan)',
    need_amount: 'Unesi cenu.', other: 'Drugo', link: 'link',
    search_title: 'Pretraga tržišta',
    search_hint: 'Jedan dodir otvara pretragu na svakom sajtu. "Prodato" pokazuje za koliko su satovi stvarno prodati. Najbolje cene upiši gore da ih poredi i prati.',
    open_all: 'Otvori sve pretrage',
    popup_hint: 'Pregledač je blokirao neke kartice. Dozvoli iskačuće prozore za ovaj sajt ili otvaraj linkove jedan po jedan.',
    g_sold: 'Prodate cene (prava tržišna vrednost)', g_used: 'Polovno i aukcije', g_new: 'Novo / prodavnice',
    st_count: 'Satova u zbirci', st_wish: 'Na listi želja', st_paid: 'Ukupno plaćeno', st_value: 'Procenjena vrednost',
    st_gain: 'Razlika', st_avg_d: 'Prosečna veličina', st_targets: 'Ciljne cene sa liste želja',
    st_brands: 'Po marki', st_movements: 'Po mehanizmu',
    s_general: 'Opšte', s_language: 'Jezik', lang_auto: 'Automatski',
    s_theme: 'Tema', theme_auto: 'Automatski', theme_dark: 'Tamna', theme_light: 'Svetla',
    s_currency: 'Glavna valuta', s_rates: 'Kursevi',
    s_rates_hint: 'Koriste se za poređenje cena u različitim valutama. Okvirni su: menjaj ih po potrebi.',
    s_sites: 'Sajtovi za pretragu', s_data: 'Tvoji podaci',
    export_json: 'Rezervna kopija (JSON, sa slikama)', export_csv: 'Izvezi CSV (tabela)',
    import_json: 'Vrati iz rezervne kopije', imported: 'Uvezeno', import_bad: 'Taj fajl ne može da se pročita.',
    import_confirm: 'Uvesti {n} satova? Satovi sa istim ID-jem se prepisuju.',
    s_delete_all: 'Obriši sve',
    delete_all_confirm: 'Obrisati SVE satove i slike na ovom uređaju? Ovo se ne može poništiti.',
    s_install: 'Instaliraj aplikaciju',
    s_install_ios: 'Na iPhone-u: dodirni Share, pa "Add to Home Screen". Na računaru (Chrome ili Edge): ikonica za instalaciju u traci sa adresom.',
    s_privacy: 'Privatno po dizajnu: sve se čuva samo na ovom uređaju, u pregledaču. Bez naloga, bez servera, bez reklama. Redovno pravi rezervnu kopiju, jer brisanje podataka pregledača briše i zbirku.'
  }
};

var CUR_LANG = 'en';

function pickLang(pref) {
  if (pref && pref !== 'auto' && I18N[pref]) return pref;
  var n = (navigator.language || 'en').slice(0, 2).toLowerCase();
  if (n === 'sr' || n === 'hr' || n === 'bs') return 'sr';
  return 'en';
}

function setLang(pref) {
  CUR_LANG = pickLang(pref);
  document.documentElement.lang = CUR_LANG;
}

function t(key) {
  var d = I18N[CUR_LANG];
  if (d && d[key] != null) return d[key];
  if (I18N.en[key] != null) return I18N.en[key];
  return key;
}
