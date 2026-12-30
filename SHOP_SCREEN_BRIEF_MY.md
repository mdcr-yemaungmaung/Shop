# Shop Mockup — Screen Brief

ဤစာတမ်းတွင် S-01၊ S-09၊ S-09-A၊ S-09-B၊ S-06 နှင့် S-04 တို့၏ ရည်ရွယ်ချက်နှင့် လုပ်ဆောင်ချက်များကို Shop Basic Design (BD) အခြေခံ၍ ဖော်ပြထားသည်။ Mockup screenshot များသည် နမူနာမြင်ကွင်းများဖြစ်ပြီး ဤနေရာတွင် ဖော်ပြသော business rule အားလုံး အလုပ်လုပ်ကြောင်း အတည်ပြုချက် မဟုတ်ပါ။

## S-01 — Shop Dashboard

**ရည်ရွယ်ချက်:** ယနေ့ reservation အခြေအနေနှင့် အရေးတကြီး ဆောင်ရွက်ရန်လိုသည့် ကိစ္စများကို တစ်နေရာတည်းမှ အမြန်သိနိုင်ရန်။

**အသုံးပြုသူ:** Shop Owner နှင့် Shop Staff။ စာချုပ်နှင့် အသုံးပြုမှုဆိုင်ရာ အချက်အလက်အချို့ကို Owner သာ မြင်နိုင်သည်။

**အဓိကအကြောင်းအရာများ**

- ယနေ့ reservation အရေအတွက်၊ checked-in နှင့် completed ပေါင်းထားသော အရေအတွက်၊ cancelled နှင့် no-show အရေအတွက်။
- Approval စောင့်နေသော booking များနှင့် ယနေ့၊ နောက်နေ့ availability။
- မကြာမီ လာရောက်မည့် reservation စာရင်း။
- Offline sync စောင့်နေသော booking နှင့် sync conflict များ။
- Owner အတွက် plan၊ trial နှင့် အသုံးပြုမှု အချက်အလက်များ။

**အသုံးပြုပုံ:** ဆိုင်ဖွင့်ချိန်တွင် approval စောင့်နေသည့် booking ကိုတွေ့လျှင် S-09 Reservation Ledger သို့ဝင်၍ ဆက်လက်ဆောင်ရွက်သည်။ Dashboard သည် အဓိကအားဖြင့် ကြည့်ရှုရန်နှင့် အခြား screen သို့သွားရန်ဖြစ်ပြီး setup ပြီးသော Owner ၏ booking လက်ခံမှုစတင်ခြင်းသည် update action ဖြစ်သည်။

[BD — S-01](../../01_bd/EzBookNow_画面設計書.md#327-s-01-店舗管理ダッシュボード)

## S-09 — Reservation Ledger

**ရည်ရွယ်ချက်:** ဆိုင်၏ booking များကို ရှာဖွေကြည့်ရှုပြီး နေ့စဉ် reservation လုပ်ငန်းများကို စီမံရန်။

**အသုံးပြုသူ:** Shop Owner နှင့် Shop Staff။

**အဓိကလုပ်ဆောင်ချက်များ**

- Reservation များကို နေ့၊ အပတ်၊ လ အလိုက်ကြည့်ခြင်း၊ customer နှင့် booking အချက်အလက်များကို စစ်ခြင်း။ Mockup တွင် search နှင့် status filter များ ပါရှိသည်။
- Reservation တစ်ခုကို S-09-A ဖြင့် အသေးစိတ်ဖွင့်ခြင်း၊ booking အသစ်ကို S-09-B မှ ထည့်ခြင်း။
- သတ်မှတ်ချက်နှင့်ကိုက်ညီသော booking များကို check-in သို့မဟုတ် no-show ဆောင်ရွက်ခြင်း။
- Pending sync၊ sync conflict နှင့် ဆက်သွယ်ရန်လိုအပ်သော booking များကို စစ်ခြင်း။ Daily reservation PDF ကို ကြည့်ရှုခြင်း သို့မဟုတ် မျှဝေခြင်း။

**Device နှင့် offline:** BD အရ mobile တွင် day view ကို default အဖြစ်သုံးပြီး week/month ကို summary ပုံစံဖြင့် ပြသည်။ Tablet နှင့်အထက်တွင် calendar grid ရှိသည်။ Offline တွင် cache ထဲရှိ ledger ကိုကြည့်နိုင်သော်လည်း check-in နှင့် approval ကဲ့သို့ update များကို online ပြန်ဖြစ်မှ ဆောင်ရွက်နိုင်သည်။ Manual booking အသစ်ထည့်ခြင်းမှာ offline တွင် ဆက်လုပ်နိုင်သော သီးခြား flow ဖြစ်သည်။

**အသုံးပြုပုံ:** ဧည့်သည် ဆိုင်ရောက်လာသောအခါ staff က ယနေ့စာရင်းမှ booking ကိုရှာ၊ အချက်အလက်စစ်ပြီး check-in လုပ်သည်။

[BD — S-09](../../01_bd/EzBookNow_画面設計書.md#316-s-09-予約台帳)

## S-09-A — Reservation Detail / Edit

**ရည်ရွယ်ချက်:** Reservation တစ်ခု၏ အသေးစိတ်ကို ကြည့်ရှုပြီး လက်ရှိ status နှင့်ကိုက်ညီသော action ကို ဆောင်ရွက်ရန်။

**အသုံးပြုသူနှင့် ဝင်ရောက်ရာ:** Shop Owner နှင့် Shop Staff တို့က S-09 ledger မှ reservation တစ်ခုကို ရွေးဖွင့်သည်။ S-01 ၏ လာမည့် reservation စာရင်းမှလည်း အသေးစိတ်သို့ ဝင်နိုင်ရန် BD တွင် သတ်မှတ်ထားသည်။

**အဓိကလုပ်ဆောင်ချက်များ**

- Customer၊ လာမည့်နေ့နှင့်အချိန်၊ လူဦးရေ၊ table နှင့် status ကိုကြည့်ခြင်း၊ လိုအပ်သော booking အချက်အလက်များကို ပြင်ဆင်ခြင်း။
- Pending booking ကို approve သို့မဟုတ် reject လုပ်ခြင်း။
- သတ်မှတ်ချက်နှင့်ကိုက်ညီသော confirmed booking ကို check-in သို့မဟုတ် no-show သတ်မှတ်ခြင်း။ သတ်မှတ်ကာလအတွင်း no-show ကို အကြောင်းပြချက်ဖြင့် ပြန်ပြင်ခြင်း။
- Customer ၏ seating preference tags ကို table assignment အတွက် ကြည့်ခြင်း။

**Business rule:** Online guest booking ကို approve မလုပ်မီ ဖုန်းဖြင့် ပြန်လည်အတည်ပြုရသည်။ ဆိုင်တွင် auto-confirm ဖွင့်ထားသော်လည်း guest booking အတွက် ဤအတည်ပြုချက် လိုအပ်သည်။

**အသုံးပြုပုံ:** Pending guest reservation ကိုဖွင့်ပြီး customer ထံ ဖုန်းပြန်ဆက်ကာ ဖုန်းအတည်ပြုချက်ကို မှတ်တမ်းတင်ပြီးမှ approve လုပ်သည်။

[BD — S-09-A](../../01_bd/EzBookNow_画面設計書.md#317-s-09-a-予約編集詳細-modal)

## S-09-B — New Reservation

**ရည်ရွယ်ချက်:** ဖုန်းမှ လက်ခံရရှိသော reservation သို့မဟုတ် ဆိုင်သို့ တိုက်ရိုက်ရောက်လာသော walk-in ကို staff က ကိုယ်စားထည့်သွင်းရန်။

**အသုံးပြုသူနှင့် ဝင်ရောက်ရာ:** Shop Owner နှင့် Shop Staff တို့က S-09 ရှိ New Booking မှ modal ကိုဖွင့်သည်။ BD အရ standalone S-10 နှင့် form component တူညီသည်။

**ထည့်သွင်းမည့်အချက်များ**

- Booking source — phone သို့မဟုတ် walk-in။
- Customer အမည်၊ ဖုန်းနံပါတ်၊ လာမည့်ရက်နှင့်အချိန်၊ လူဦးရေ။
- လိုအပ်ပါက table၊ seating preference၊ email နှင့် မှတ်ချက်။

**Business rules:** လာမည့်အချိန်သည် ဆိုင်ဖွင့်ချိန်နှင့် available slot ကိုက်ညီရသည်။ Offline တွင် booking ကို စက်ထဲသိမ်းပြီး connection ပြန်ရလျှင် sync လုပ်ရန် BD တွင် သတ်မှတ်ထားသည်။ Sync conflict ဖြစ်လျှင် staff ကို အသိပေးပြီး customer နှင့် ပြန်ညှိရမည်။ အခြားအချိန်သို့ အလိုအလျောက် မရွှေ့ပါ။ Trial ကုန်ဆုံးပြီး စာချုပ်မဆက်ရသေးသော အချို့အခြေအနေတွင် booking အသစ်လက်ခံမှုကို ပိတ်ထားသော်လည်း ရှိပြီးသား booking များကို ဆက်စီမံနိုင်သည်။

**အသုံးပြုပုံ:** Customer က ဖုန်းဆက်ပြီး မနက်ဖြန် ည ၇ နာရီ လူ ၄ ယောက်အတွက် ကြိုတင်လိုပါက staff က ဤ form မှ ထည့်သည်။

[BD — S-10 / S-09-B](../../01_bd/EzBookNow_画面設計書.md#315-s-10--s-09-b-手動予約登録電話予約オフライン対応pkg1必須)

## S-06 — Table Management

**ရည်ရွယ်ချက်:** ဆိုင်ရှိ table နှင့် seating အချက်အလက်များကို သတ်မှတ်ပြီး booking capacity နှင့် table assignment အတွက် အခြေခံ data ပြင်ဆင်ရန်။

**အသုံးပြုသူ:** BD အရ table setup ကို Shop Owner က စီမံသည်။

**အဓိကလုပ်ဆောင်ချက်များ**

- Table အမည်၊ လူဦးရေ capacity၊ active/inactive နှင့် display order သတ်မှတ်ခြင်း။
- Window view၊ quiet area၊ outdoor စသည့် seat tags များကို table တွင် သတ်မှတ်ခြင်း။
- ဆိုင်အလိုက် seat tags များကို ထည့်ခြင်း၊ ပြင်ခြင်း၊ စီခြင်းနှင့် ဖယ်ရှားခြင်း။
- S-05 Availability Settings နှင့် S-09 table assignment အတွက် အခြေခံအချက်အလက်ပေးခြင်း။

**အသုံးပြုပုံ:** လူ ၄ ယောက်ဆံ့ window-side table အသစ်တိုးပါက Owner က table အမည်၊ capacity နှင့် window tag ကို မှတ်ပုံတင်သည်။

**Floor view:** Mockup source တွင် floor view နှင့် table အခြေအနေပြသမှုအချို့ ရှိသည်။ သို့သော် BD ၏ S-06 Pkg1 သတ်မှတ်ချက်သည် အဓိကအားဖြင့် table နှင့် seat-tag setup ကို ဖော်ပြထားသည်။ Visual floor plan နှင့် live operational states အားလုံး BD နှင့် ကိုက်ညီမှုကို အသေးစိတ်ထပ်စစ်ရန် လိုသည်။

[BD — S-06](../../01_bd/EzBookNow_画面設計書.md#3281-s-06-席テーブル管理)

## S-04 — Staff Account Management

**ရည်ရွယ်ချက်:** ဆိုင်၏ operation system သို့ ဝင်ရောက်အသုံးပြုမည့် staff login account များကို ထိန်းချုပ်ရန်။

**အသုံးပြုသူ:** BD အရ account များကို Shop Owner က စီမံသည်။

**အဓိကလုပ်ဆောင်ချက်များ**

- လက်ရှိဆိုင်ရှိ staff account စာရင်းကိုကြည့်ပြီး staff အသစ်ကို email ဖြင့် ဖိတ်ကြားခြင်း၊ လိုအပ်ပါက ပြန်ဖိတ်ကြားခြင်း။
- Account ကို active သို့မဟုတ် suspended လုပ်ခြင်း။
- 2FA registration အခြေအနေကိုကြည့်၍ လိုအပ်လျှင် reset link ပို့ခြင်း။
- Owner တစ်ဦးတည်းပိုင် ဆိုင်များစွာရှိပါက staff ၏ ဆိုင်ခွဲပါဝင်မှုကို စီမံခြင်း။
- Staff ကို လက်ရှိဆိုင်မှသာ ဖယ်ရှားခြင်း သို့မဟုတ် account တစ်ခုလုံးကို ဖျက်ခြင်း။

**Business rules:** Staff တစ်ဦးသည် Owner တစ်ဦးတည်းပိုင် ဆိုင်များစွာတွင် account တစ်ခုတည်းဖြင့် ပါဝင်နိုင်သည်။ Account suspend လုပ်လျှင် သက်ဆိုင်သော ဆိုင်အားလုံးတွင် သက်ရောက်သည်။ လက်ရှိဆိုင်မှ ဖယ်ရှားသော်လည်း အခြားဆိုင်တွင် ပါဝင်နေသေးလျှင် account ဆက်ရှိပြီး နောက်ဆုံးဆိုင်မှ ဖယ်ရှားလျှင် account ကိုပါ logical delete လုပ်သည်။ Owner က staff ၏ 2FA ကို တိုက်ရိုက်ပိတ်ခြင်းမဟုတ်ဘဲ reset link ပို့ခြင်းဖြင့် ကူညီပေးသည်။

**Staff directory နှင့် ကွာခြားချက်:** S-04 သည် system login account management ဖြစ်သည်။ Customer-facing staff profile သို့မဟုတ် ဝန်ဆောင်မှုပေးသူစာရင်းဖြစ်သော S-55 နှင့် BD တွင် သီးခြားသတ်မှတ်ထားပြီး S-55 သည် Pkg1 နောက်ပိုင်း scope ဖြစ်သည်။

[BD — S-04](../../01_bd/EzBookNow_画面設計書.md#3282-s-04-スタッフアカウント管理)

## Screen များ၏ ဆက်စပ်မှု

နေ့စဉ်လုပ်ငန်းတွင် **S-01 မှ အခြေအနေကြည့် → S-09 မှ booking စီမံ → S-09-A/B ဖြင့် booking တစ်ခုချင်းကို ကြည့်ခြင်း သို့မဟုတ် ထည့်ခြင်း** ဟု ဆက်စပ်သည်။ S-06 က table data ကို ပြင်ဆင်ပေးပြီး S-04 က system သို့ ဝင်အသုံးပြုနိုင်သော staff account များကို စီမံပေးသည်။

ယခင်ရိုက်ထားသော device သုံးမျိုး၏ screenshots များကို [screenshot folder](../screenshots/user-generated/shop/request-20261224/) တွင် ကြည့်နိုင်သည်။
