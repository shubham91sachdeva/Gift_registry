/* Starting catalogue. It seeds the sheet on first use; after that, edit items inside the app (log in as a parent).
   To change the starting list, edit this file then run: python3 tools/make_script.py
   price: 1 = under Rs 1,000 | 2 = Rs 1,000-3,000 | 3 = Rs 3,000-10,000 | 4 = over Rs 10,000 (approximate)
   qty:   how many are needed in total (twins, so many items are x2)
   need:  "must" or "nice"
   q:     optional search words for the shop links (defaults to the name) */
const PHASES = [
  { id: "third",    label: "Third trimester",        blurb: "Nursery set-up and comfort for the last months" },
  { id: "hospital", label: "Hospital and going home", blurb: "The bag, the birth day and the ride home" },
  { id: "newborn",  label: "Newborn, 0-3 months",     blurb: "Sleep, feeding, bath, clothes and care" },
  { id: "mom",      label: "Mom's recovery",          blurb: "Feeding, healing and rest after delivery" },
  { id: "early",    label: "Months 3-6",              blurb: "Play, outings and first milestones" }
];

const ITEMS = [
  /* ---------- Third trimester ---------- */
  { id: "crib", name: "Baby crib or cot", phase: "third", qty: 2, price: 3, need: "must", note: "Firm mattress, bars no more than 6 cm apart. A co-sleeper that attaches to the bed also works.", q: "baby crib cot" },
  { id: "crib-mattress", name: "Crib mattress", phase: "third", qty: 2, price: 2, need: "must", note: "Firm and breathable. Pick the size that matches the crib.", q: "baby crib mattress" },
  { id: "mattress-protector", name: "Waterproof mattress protectors", phase: "third", qty: 4, price: 1, need: "must", note: "Two per crib so one is always dry.", q: "waterproof mattress protector baby" },
  { id: "fitted-sheets", name: "Fitted crib sheets (cotton)", phase: "third", qty: 6, price: 1, need: "must", note: "Soft, plain, light colours.", q: "baby crib fitted sheet cotton" },
  { id: "swaddles", name: "Muslin swaddle wraps", phase: "third", qty: 8, price: 1, need: "must", note: "Large size, pack of 2 or 3. These get used for everything.", q: "muslin swaddle wrap baby" },
  { id: "blankets", name: "Light cotton blankets", phase: "third", qty: 4, price: 1, need: "must", note: "Light for Bengaluru weather. No heavy quilts.", q: "baby cotton blanket" },
  { id: "baby-monitor", name: "Baby monitor", phase: "third", qty: 1, price: 3, need: "nice", note: "A camera monitor helps when both babies sleep in a separate room.", q: "baby monitor camera" },
  { id: "night-lamp", name: "Soft night lamp", phase: "third", qty: 1, price: 1, need: "nice", note: "Dim and warm for night feeds.", q: "baby night lamp" },
  { id: "diaper-station", name: "Changing table or diaper caddy", phase: "third", qty: 1, price: 2, need: "nice", note: "A caddy keeps diapers, wipes and cream within reach.", q: "baby diaper caddy organizer" },
  { id: "changing-mats", name: "Waterproof changing mats", phase: "third", qty: 3, price: 1, need: "must", note: "", q: "baby waterproof changing mat" },
  { id: "laundry-basket", name: "Laundry basket for baby clothes", phase: "third", qty: 1, price: 1, need: "nice", note: "", q: "laundry basket" },
  { id: "baby-detergent", name: "Baby-safe laundry detergent", phase: "third", qty: 2, price: 1, need: "must", note: "Wash all clothes before use with a gentle, fragrance-free liquid.", q: "baby laundry detergent liquid" },
  { id: "wardrobe", name: "Small baby wardrobe or storage cubes", phase: "third", qty: 1, price: 2, need: "nice", note: "", q: "baby storage organizer" },
  { id: "pregnancy-pillow", name: "Full-body pregnancy pillow", phase: "third", qty: 1, price: 2, need: "must", note: "For back and hip support while sleeping. Also useful after delivery.", q: "full body pregnancy pillow" },
  { id: "maternity-wear", name: "Maternity nightwear and loungewear", phase: "third", qty: 3, price: 2, need: "nice", note: "Soft, loose and button-front so it works for feeding too.", q: "maternity night suit feeding" },
  { id: "maternity-support-belt", name: "Maternity support belt", phase: "third", qty: 1, price: 2, need: "nice", note: "A soft, adjustable one for the last months.", q: "maternity support belt" },
  { id: "stretch-oil", name: "Stretch mark cream or body butter", phase: "third", qty: 2, price: 1, need: "nice", note: "", q: "stretch mark cream pregnancy" },
  { id: "footrest-massager", name: "Foot massager or footrest", phase: "third", qty: 1, price: 2, need: "nice", note: "For swollen feet at the end of the day.", q: "foot massager" },
  { id: "comfy-footwear", name: "Soft, non-slip slippers", phase: "third", qty: 2, price: 1, need: "nice", note: "", q: "women non slip soft slippers" },
  { id: "prenatal-class", name: "Childbirth or newborn-care class", phase: "third", qty: 1, price: 2, need: "nice", note: "Gift voucher for a couples' class.", q: "prenatal class" },

  /* ---------- Hospital and going home ---------- */
  { id: "hospital-bag", name: "Large hospital bag or trolley", phase: "hospital", qty: 1, price: 2, need: "must", note: "Room for two babies' things plus mom's.", q: "hospital bag trolley travel" },
  { id: "pouches", name: "Zip pouches to pack the bag", phase: "hospital", qty: 6, price: 1, need: "nice", note: "Label them: mom, baby 1, baby 2, documents.", q: "packing pouches zip" },
  { id: "bodysuits-nb", name: "Newborn bodysuits, front-open", phase: "hospital", qty: 12, price: 1, need: "must", note: "Size NB and 0-3 months. Soft cotton, no scratchy tags.", q: "newborn bodysuit cotton" },
  { id: "sleepsuits", name: "Sleepsuits with zip or snaps", phase: "hospital", qty: 8, price: 1, need: "must", note: "", q: "newborn sleepsuit cotton zip" },
  { id: "caps-mittens", name: "Caps, mittens and socks sets", phase: "hospital", qty: 6, price: 1, need: "must", note: "Cotton, no loose threads.", q: "newborn cap mittens booties set" },
  { id: "going-home-outfit", name: "Going-home outfits", phase: "hospital", qty: 2, price: 2, need: "nice", note: "One for each baby. A little special, but easy to put on.", q: "newborn going home outfit" },
  { id: "hospital-blankets", name: "Soft receiving blankets", phase: "hospital", qty: 4, price: 1, need: "must", note: "", q: "baby receiving blanket" },
  { id: "diapers-nb", name: "Newborn diapers", phase: "hospital", qty: 4, price: 2, need: "must", note: "Size NB packs. Buy small quantities first, since babies outgrow sizes fast.", q: "newborn diapers" },
  { id: "wipes", name: "Water or fragrance-free baby wipes", phase: "hospital", qty: 6, price: 1, need: "must", note: "", q: "baby wipes fragrance free" },
  { id: "car-seat", name: "Infant car seats (rear-facing)", phase: "hospital", qty: 2, price: 4, need: "must", note: "Needed for the first ride home from hospital. Look for ISOFIX if the car supports it.", q: "infant car seat" },
  { id: "maternity-gown", name: "Front-open hospital gowns for mom", phase: "hospital", qty: 3, price: 2, need: "must", note: "Loose, easy for feeding and for stitches or a C-section.", q: "maternity hospital gown feeding" },
  { id: "disposable-underwear", name: "Disposable postpartum underwear", phase: "hospital", qty: 3, price: 1, need: "must", note: "Packs of 5 or 10.", q: "disposable maternity underwear" },
  { id: "maternity-pads", name: "Maternity pads", phase: "hospital", qty: 4, price: 1, need: "must", note: "Heavy flow, extra long.", q: "maternity pads heavy flow" },
  { id: "toiletries", name: "Hospital toiletries kit for mom", phase: "hospital", qty: 1, price: 1, need: "nice", note: "", q: "travel toiletries kit women" },
  { id: "lip-balm-snacks", name: "Hospital snack and comfort box", phase: "hospital", qty: 1, price: 1, need: "nice", note: "Makhana, nuts, dates, lip balm and a few things she can reach for between feeds.", q: "healthy snack box makhana" },
  { id: "photo-session", name: "Newborn photoshoot voucher", phase: "hospital", qty: 1, price: 3, need: "nice", note: "A home or studio session in the first two weeks.", q: "newborn photoshoot" },

  /* ---------- Newborn, 0-3 months ---------- */
  { id: "bassinet", name: "Bassinet or rocker for the living room", phase: "newborn", qty: 2, price: 3, need: "nice", note: "Lets them nap near you in the daytime.", q: "baby bassinet rocker" },
  { id: "bouncer", name: "Baby bouncer or rocker chair", phase: "newborn", qty: 2, price: 3, need: "nice", note: "A safe place to put one baby down while you hold the other.", q: "baby bouncer rocker" },
  { id: "sleep-sacks", name: "Sleep sacks or wearable blankets", phase: "newborn", qty: 4, price: 1, need: "nice", note: "A safer alternative to loose blankets in the crib.", q: "baby sleep sack cotton" },
  { id: "baby-carrier", name: "Baby carrier or wrap", phase: "newborn", qty: 2, price: 3, need: "nice", note: "One carrier per parent frees up your hands.", q: "baby carrier newborn" },
  { id: "stroller", name: "Twin stroller", phase: "newborn", qty: 1, price: 4, need: "must", note: "Side-by-side or tandem. Check it fits through your door and in the car boot.", q: "twin stroller" },
  { id: "bath-tub", name: "Baby bath tubs", phase: "newborn", qty: 2, price: 1, need: "must", note: "With a newborn insert, so one can be bathed while the other waits.", q: "baby bath tub newborn" },
  { id: "bath-thermometer", name: "Bath thermometer", phase: "newborn", qty: 1, price: 1, need: "nice", note: "", q: "baby bath thermometer" },
  { id: "hooded-towels", name: "Hooded baby towels", phase: "newborn", qty: 4, price: 1, need: "must", note: "", q: "baby hooded towel cotton" },
  { id: "washcloths", name: "Soft washcloths", phase: "newborn", qty: 10, price: 1, need: "must", note: "", q: "baby washcloth" },
  { id: "bath-products", name: "Gentle baby wash, shampoo and moisturiser", phase: "newborn", qty: 2, price: 1, need: "must", note: "Fragrance-free and tear-free. Skip talc.", q: "baby wash shampoo fragrance free" },
  { id: "nappy-cream", name: "Diaper rash cream", phase: "newborn", qty: 3, price: 1, need: "must", note: "Zinc-oxide based.", q: "diaper rash cream" },
  { id: "diapers-s", name: "Diapers, size S", phase: "newborn", qty: 6, price: 2, need: "must", note: "They outgrow newborn size in 3-4 weeks.", q: "baby diapers small" },
  { id: "cloth-nappies", name: "Cloth nappies or langots", phase: "newborn", qty: 20, price: 1, need: "nice", note: "Good for naps at home and for the nights between diaper changes.", q: "cotton baby langot nappy" },
  { id: "diaper-disposal", name: "Diaper disposal bags", phase: "newborn", qty: 6, price: 1, need: "must", note: "", q: "diaper disposal bags scented" },
  { id: "baby-clothes-3m", name: "Clothes, 3-6 months", phase: "newborn", qty: 12, price: 2, need: "nice", note: "They grow fast, so a few extra sizes up help.", q: "baby clothes 3-6 months" },
  { id: "bibs-burp", name: "Bibs and burp cloths", phase: "newborn", qty: 16, price: 1, need: "must", note: "Plenty. Spit-up is constant.", q: "baby bibs burp cloths" },
  { id: "feeding-bottles", name: "Anti-colic feeding bottles", phase: "newborn", qty: 6, price: 2, need: "must", note: "Start with 3 or 4 and see which style the babies accept.", q: "anti colic baby feeding bottle" },
  { id: "bottle-brush", name: "Bottle brush and drying rack", phase: "newborn", qty: 1, price: 1, need: "must", note: "", q: "baby bottle brush drying rack" },
  { id: "sterilizer", name: "Bottle sterilizer and dryer", phase: "newborn", qty: 1, price: 3, need: "must", note: "", q: "baby bottle sterilizer dryer" },
  { id: "bottle-warmer", name: "Bottle warmer", phase: "newborn", qty: 1, price: 2, need: "nice", note: "", q: "baby bottle warmer" },
  { id: "pacifiers", name: "Orthodontic pacifiers", phase: "newborn", qty: 4, price: 1, need: "nice", note: "Only if you plan to use them.", q: "orthodontic pacifier newborn" },
  { id: "thermometer", name: "Digital thermometer", phase: "newborn", qty: 1, price: 1, need: "must", note: "A forehead or ear model is easiest on a squirming baby.", q: "digital infant thermometer" },
  { id: "nail-care", name: "Baby nail clipper and file set", phase: "newborn", qty: 1, price: 1, need: "must", note: "", q: "baby nail care set" },
  { id: "first-aid", name: "Baby grooming and first-aid kit", phase: "newborn", qty: 1, price: 1, need: "must", note: "Nasal aspirator, brush, comb and saline.", q: "baby grooming healthcare kit" },
  { id: "humidifier", name: "Room humidifier or air purifier", phase: "newborn", qty: 1, price: 3, need: "nice", note: "Helpful through cold-and-cough season.", q: "baby humidifier" },
  { id: "white-noise", name: "White-noise machine", phase: "newborn", qty: 1, price: 2, need: "nice", note: "Helps both babies settle, and masks household noise.", q: "white noise machine baby" },
  { id: "twin-schedule", name: "Feeding and sleep tracker for twins", phase: "newborn", qty: 1, price: 1, need: "nice", note: "A wall chart or app subscription for tracking two babies' feeds and diapers.", q: "baby feeding tracker chart" },
  { id: "meal-prep", name: "Meal delivery vouchers for the family", phase: "newborn", qty: 6, price: 2, need: "nice", note: "A home-cooked meal in the first weeks is a gift worth a lot.", q: "meal delivery gift card" },
  { id: "cleaning-help", name: "Home cleaning or help hours", phase: "newborn", qty: 4, price: 2, need: "nice", note: "A gift of time more than a thing.", q: "home cleaning service" },

  /* ---------- Mom's recovery ---------- */
  { id: "nursing-pillow", name: "Twin nursing pillow", phase: "mom", qty: 1, price: 2, need: "must", note: "Lets her feed both babies at once.", q: "twin nursing pillow" },
  { id: "nursing-bras", name: "Nursing bras", phase: "mom", qty: 4, price: 2, need: "must", note: "Buy in the last weeks, in a size with some room.", q: "nursing bra maternity" },
  { id: "nursing-pads", name: "Nursing pads", phase: "mom", qty: 4, price: 1, need: "must", note: "Washable or disposable.", q: "nursing breast pads" },
  { id: "breast-pump", name: "Electric breast pump (double)", phase: "mom", qty: 1, price: 4, need: "must", note: "A double pump saves time with twins.", q: "double electric breast pump" },
  { id: "storage-bags", name: "Milk storage bags and trays", phase: "mom", qty: 3, price: 1, need: "must", note: "", q: "breast milk storage bags" },
  { id: "nipple-cream", name: "Nipple cream", phase: "mom", qty: 2, price: 1, need: "must", note: "", q: "nipple cream lanolin" },
  { id: "postpartum-belt", name: "Postpartum belly belt", phase: "mom", qty: 1, price: 2, need: "nice", note: "Ask her doctor before using one, especially after a C-section.", q: "postpartum belly belt" },
  { id: "peri-bottle", name: "Peri bottle and sitz bath", phase: "mom", qty: 1, price: 1, need: "nice", note: "", q: "sitz bath peri bottle" },
  { id: "hot-water-bottle", name: "Heating pad or hot water bag", phase: "mom", qty: 1, price: 1, need: "nice", note: "", q: "hot water bag heating pad" },
  { id: "water-bottle", name: "Large insulated water bottle", phase: "mom", qty: 1, price: 1, need: "must", note: "Easy to reach during long feeds and night wake-ups.", q: "insulated water bottle 1 litre" },
  { id: "lactation", name: "Lactation consultant visit", phase: "mom", qty: 1, price: 2, need: "nice", note: "A home visit in the first week is a gift of confidence.", q: "lactation consultant" },
  { id: "spa-massage", name: "Postpartum massage voucher", phase: "mom", qty: 1, price: 3, need: "nice", note: "", q: "postpartum massage" },
  { id: "bed-tray", name: "Bed tray or reading pillow", phase: "mom", qty: 1, price: 1, need: "nice", note: "", q: "bed tray table" },

  /* ---------- Months 3-6 ---------- */
  { id: "play-gym", name: "Play gym or activity mat", phase: "early", qty: 2, price: 2, need: "nice", note: "", q: "baby play gym activity mat" },
  { id: "soft-books", name: "Soft cloth and board books", phase: "early", qty: 6, price: 1, need: "nice", note: "High-contrast pictures work well in the first months.", q: "baby cloth books high contrast" },
  { id: "rattles-teethers", name: "Rattles and teething toys", phase: "early", qty: 6, price: 1, need: "nice", note: "BPA-free.", q: "baby rattle teether set" },
  { id: "tummy-time", name: "Tummy-time pillow or mat", phase: "early", qty: 2, price: 1, need: "nice", note: "", q: "tummy time mat pillow" },
  { id: "stroller-fan", name: "Stroller rain cover and sunshade", phase: "early", qty: 1, price: 1, need: "nice", note: "", q: "stroller rain cover sunshade" },
  { id: "growth-journal", name: "Milestone cards or baby journal", phase: "early", qty: 2, price: 1, need: "nice", note: "A set per baby.", q: "baby milestone cards journal" },
  { id: "high-chair", name: "High chairs", phase: "early", qty: 2, price: 3, need: "nice", note: "For solids at around 6 months. Can wait until closer to then.", q: "baby high chair" }
];
