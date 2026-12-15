#!/bin/bash
# ══════════════════════════════════════════════════════════════
#  حارس المزامنة — شغّله أول حاجة في أي شات جديد على OCTA
#  (٢٣ أكتوبر ٢٠٢٦ — اتطوّر: بيقول اتجاه الفرق مش بس «فيه فرق»)
# ══════════════════════════════════════════════════════════════
#
#  📌 ليه الاتجاه مهم؟
#     «≠» من غير اتجاه = إنذار كاذب. اللي بيفرق:
#       🚨 الإنتاج فيه شغل ناقص من GitHub ⇒ هيضيع مع أي نشر
#          من GitHub (ده اللي حصل مع octa-back.js — الملف كله).
#       ✅ GitHub متقدّم ⇒ ده نشر معلّق، مفيش خطر ضياع.
#
#  ⛔⚠️ خدعة raw.githubusercontent.com:
#     الملفات الجديدة بترجع 404 من raw حتى بعد الـpush (كاش قديم)
#     ⇒ الفحص بيرجع «مفيش الملف» وبيقول «حاجة ناقصة» وبيغلط.
#     الحل: نجيب الملف من الـAPI (أدق) ونرجع للـraw بس لو الـAPI
#     مش متاح (من غير توكن).
# ══════════════════════════════════════════════════════════════

BASE="https://octashares.com"
REPO="ahmed3zz2020-source/octa"
TMP=$(mktemp -d)
UA="Mozilla/5.0 (X11; Linux x86_64) octa-sync"
# ⛔⛔ ١٥ ديسمبر ٢٠٢٦ — توكن الـAPI
#   📌 السبب: السكربت كان بيستخدم \$GITHUB_TOKEN (ميّت · 401 Bad credentials)
#     ⇒ طلب الـAPI بيفشل ⇒ بيرجع لـraw.githubusercontent.com ⇒ واللي
#     هناك **كاش قديم** ⇒ إنذار «فرق وهمي» في كل جولة.
#   ✅ الحل: نستخدم التوكن الحيّ (GITHUB_TOKEN_OCTA) الأول، ونقول بوضوح
#     لو رجعنا للـraw إن المقارنة ممكن تكون على نسخة قديمة.
GH_TOKEN="${GITHUB_TOKEN_OCTA:-${GITHUB_TOKEN:-}}"
# ⭐ ١٤ ديسمبر ٢٠٢٦ — مسار المستودع (عشان نلاقي index.html المحلي
#   من غير ما نكون داخل مجلده).
SCRIPT_DIR=$(cd "$(dirname "$0")" && pwd)

echo "═══════════════════════════════════════════════════════"
echo "  فحص المزامنة — $(date '+%Y-%m-%d %H:%M')"
echo "═══════════════════════════════════════════════════════"

# ⛔⛔ ١٤ ديسمبر ٢٠٢٦ — F-005 (الانحراف الكاذب):
#   السبب: جذر الإنتاج "/" بيقدّم market.html (الصفحة العامة) للزائر
#   المجهول — مش index.html (التطبيق) ⇒ أي مقارنة بين الجذر
#   وindex.html بتطلع اختلاف كاذب.
#   ✅ الحل: نجيب التطبيق من مسار SPA ("/tools") اللي بيقدّم index.html
#   للجميع ⇒ المقارنة صح. (والبوابة بتفضل زي ما هي)
curl -sfL --compressed --max-time 60 -A "$UA" "$BASE/" -o "$TMP/root.html" || { echo "❌ الموقع مش راد — استنى"; exit 1; }
curl -sfL --compressed --max-time 60 -A "$UA" "$BASE/tools?_sync=$(date +%s)" -o "$TMP/index.html" || cp "$TMP/root.html" "$TMP/index.html"

# ⛔⛔⛔ (١٠ نوفمبر ٢٠٢٦) إصلاح نقطة كاذبة في الحارس:
#   جذر الموقع "/" بقى بيقدّم market.html (الصفحة العامة) مش index.html
#   (التطبيق) ⇒ كان الحارس بيقارن ٤ ملفات من الصفحة العامة بس
#   ⇒ كان بيقول "كل حاجة مظبوطة" والتطبيق فيه فروق حقيقية!
#   ✅ الحل: قائمة الأصول تُؤخذ من index.html في GitHub (كل الـ٤٧ سكربت)
#      مش من الجذر المنشور.
FILES=""
if [ -n "$GH_TOKEN" ]; then
  curl -sfL --max-time 30 -A "$UA" -H "Authorization: Bearer $GH_TOKEN" \
    -H "Accept: application/vnd.github+json" \
    "https://api.github.com/repos/$REPO/contents/index.html?ref=main" \
    | python3 -c "
import json,sys,base64
try:
    d=json.load(sys.stdin)
    sys.stdout.buffer.write(base64.b64decode(d['content']))
except Exception:
    pass
" > "$TMP/gh_index"
fi
[ -s "$TMP/gh_index" ] || { curl -sfL --max-time 30 -A "$UA" \
  "https://raw.githubusercontent.com/$REPO/main/index.html" -o "$TMP/gh_index"; echo "  ⚠️ الـAPI مش متاح ⇒ المقارنة على raw (كاش قديم ⇒ فرق وهمي ممكن)"; }
if [ -s "$TMP/gh_index" ]; then
  FILES=$(grep -o 'assets/[a-zA-Z0-9/._-]*\.\(js\|css\)' "$TMP/gh_index" | sort -u)
fi
[ -n "$FILES" ] || FILES=$(grep -o 'assets/[a-zA-Z0-9/._-]*\.\(js\|css\)' "$TMP/index.html" | sort -u)
# ⛔⛔ ١٥ ديسمبر ٢٠٢٦ — استثناء assets/js/octa-sw.js من المقارنة النصية
#   📌 السبب: الـworker بيخدم دايمًا «killer» ثابت لهذا المسار (worker.js)
#     ⇒ الملف في الريبو (نسخة مقروءة) مش اللي بيتبعت للمتصفح ⇒
#     أي مقارنة نصية بتطلع «فرق وهمي» في كل جولة وبيملّي المحلّق.
#   ✅ الحل: نستثنيه من المقارنة ونقول ده بوضوح في التقرير.
FILES=$(echo "$FILES" | grep -v '^assets/js/octa-sw\.js$' || true)
echo "  📦 أصول مفحوصة: $(echo "$FILES" | wc -w) (مستثنى: assets/js/octa-sw.js — الـworker بيخدم killer ثابت)"

DRIFT=0
LOST=0
AHEAD=0
LIST=""

# ⭐⭐⭐ ١٤ ديسمبر ٢٠٢٦ — F-006: مقارنة ختم النسخة
#   📌 السبب: الفحص بالمحتوى بس كان بيقول «GitHub متقدّم» من غير
#      رقم ⇒ صعب نعرف الإنتاج متأخّر قد إيه.
#   ✅ الحل: نقارن ختم البناء (BUILD) المحلي بالمخدوم ⇒ رقم واضح.
LOCAL_BUILD=$(grep -oE "BUILD = 'v=[0-9]+'" "$SCRIPT_DIR/index.html" 2>/dev/null | head -1 | grep -oE 'v=[0-9]+' || true)
LIVE_BUILD=$(grep -oE "BUILD = 'v=[0-9]+'" "$TMP/index.html" 2>/dev/null | head -1 | grep -oE 'v=[0-9]+' || true)
if [ -n "$LOCAL_BUILD" ] && [ -n "$LIVE_BUILD" ]; then
  if [ "$LOCAL_BUILD" = "$LIVE_BUILD" ]; then
    echo "  ✅ ختم النسخة مطابق ($LIVE_BUILD)"
  else
    # ⭐ ملاحظة: كل نشر بيعيد بناء الختم (دقيقة جديدة) ⇒ الفرق في
    #   الدقيقة بعد النشر طبيعي. المهم = **التاريخ**: لو تاريخ
    #   الإنتاج أقدم ⇒ الإنتاج متأخّر فعلاً (F-006).
    LOCAL_DAY=${LOCAL_BUILD#v=}; LOCAL_DAY=${LOCAL_DAY:0:8}
    LIVE_DAY=${LIVE_BUILD#v=};  LIVE_DAY=${LIVE_DAY:0:8}
    if [ "$LIVE_DAY" != "$LOCAL_DAY" ]; then
      echo "  🚨 ختم النسخة: الإنتاج=$LIVE_BUILD · المستودع=$LOCAL_BUILD ⇒ الإنتاج متأخّر (نشر معلّق)"
      LIST="$LIST\n  🚨 ختم النسخة"
    else
      echo "  ℹ️  ختم النسخة: الإنتاج=$LIVE_BUILD · المستودع=$LOCAL_BUILD (نفس اليوم — طبيعي بعد النشر)"
    fi
  fi
else
  echo "  ⚠️  ختم النسخة مش مقروء (المحلي='${LOCAL_BUILD}' · المخدوم='${LIVE_BUILD}')"
fi

for f in $FILES; do
  curl -sfL --compressed --max-time 40 -A "$UA" "$BASE/$f" -o "$TMP/live" || continue
  # ⛔ الـAPI أولاً (بيتجنّب كاش الـ404 القديم) — وبتوك لو متاح
  if [ -n "$GH_TOKEN" ]; then
    curl -sfL --max-time 30 -A "$UA" -H "Authorization: Bearer $GH_TOKEN" \
      -H "Accept: application/vnd.github+json" \
      "https://api.github.com/repos/$REPO/contents/$f?ref=main" \
      | python3 -c "
import json,sys,base64
try:
    d=json.load(sys.stdin)
    sys.stdout.buffer.write(base64.b64decode(d['content']))
except Exception:
    pass
" > "$TMP/gh"
  fi
  if [ ! -s "$TMP/gh" ]; then
    curl -sfL --max-time 30 -A "$UA" \
      "https://raw.githubusercontent.com/$REPO/main/$f" -o "$TMP/gh"
    echo "  ⚠️ $f — من raw (كاش قديم ⇒ الفرق ممكن يكون وهمي)"
  fi
  [ -s "$TMP/gh" ] || { echo "  ⚠️  $f — مش موجود في GitHub"; LOST=$((LOST+1)); DRIFT=$((DRIFT+1)); LIST="$LIST\n  ⚠️  $f — الملف كله ناقص"; continue; }

  LIVE=$(md5sum < "$TMP/live" | cut -d' ' -f1)
  GH=$(md5sum < "$TMP/gh" | cut -d' ' -f1)
  if [ "$LIVE" != "$GH" ]; then
    DRIFT=$((DRIFT+1))
    # ⛔ اتجاه الفرق: مين عنده سطور زيادة عن التاني
    MORE_LIVE=$(comm -23 <(sed 's/^[[:space:]]*//;s/[[:space:]]*$//' "$TMP/live" | grep -v '^$' | grep -v '^/\*' | grep -v '^\*' | grep -v '^//' | sort -u) \
                      <(sed 's/^[[:space:]]*//;s/[[:space:]]*$//' "$TMP/gh"  | grep -v '^$' | grep -v '^/\*' | grep -v '^\*' | grep -v '^//' | sort -u) | wc -l)
    MORE_GH=$(comm -13 <(sed 's/^[[:space:]]*//;s/[[:space:]]*$//' "$TMP/live" | grep -v '^$' | grep -v '^/\*' | grep -v '^\*' | grep -v '^//' | sort -u) \
                     <(sed 's/^[[:space:]]*//;s/[[:space:]]*$//' "$TMP/gh"  | grep -v '^$' | grep -v '^/\*' | grep -v '^\*' | grep -v '^//' | sort -u) | wc -l)
    if [ "$MORE_LIVE" -gt "$MORE_GH" ]; then
      LOST=$((LOST+1))
      echo "  🚨 $f — الإنتاج فيه شغل ناقص من GitHub ($MORE_LIVE سطر) ⇒ هيضيع مع أي نشر!"
      LIST="$LIST\n  🚨 $f"
    else
      AHEAD=$((AHEAD+1))
      echo "  ✅ $f — GitHub متقدّم ($MORE_GH سطر زيادة) ⇒ نشر معلّق، مفيش خطر"
      LIST="$LIST\n  ✅ $f"
    fi
  fi
  rm -f "$TMP/gh"
done

echo "═══════════════════════════════════════════════════════"
if [ "$DRIFT" = "0" ]; then
  echo "  ✅ كل حاجة مظبوطة. GitHub = الإنتاج."
else
  echo "  📊 الاختلافات: $DRIFT"
  echo "     🚨 شغل على الإنتاج ناقص من GitHub (بيضيع!): $LOST"
  echo "     ✅ GitHub متقدّم (نشر معلّق — مفيش خطر): $AHEAD"
  if [ "$LOST" -gt 0 ]; then
    echo ""
    echo "  ⛔⛔⛔ لازم تنقّذ الـ$LOST دول في GitHub قبل أي نشر."
    echo "     (اسحب الملف من octashares.com وحطه في الريبو)."
  fi
  echo "  ⛔ ممنوع تنشر على الدومين غير بإذن أحمد."
fi
echo "═══════════════════════════════════════════════════════"
rm -rf "$TMP"
