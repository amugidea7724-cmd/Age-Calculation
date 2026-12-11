/* الوصول للعناصر */

const $ = id => document.getElementById(id);

/* التنقل بين الصفحات */

let currentPage="welcomePage";

function showPage(pageId){
    const next=$(pageId);

    if(!next || currentPage===pageId) return;

    $(currentPage).classList.remove("active");
    next.classList.add("active");

    currentPage=pageId;

    if(pageId==="resultsPage" && birthDate){
        updateAllResults();
    }
}

/* تحويل الأرقام العربية والفارسية */

function normalizeNumbers(value){
    const arabic="٠١٢٣٤٥٦٧٨٩";
    const persian="۰۱۲۳۴۵۶۷۸۹";

    return String(value)
        .replace(/[٠-٩]/g,d=>arabic.indexOf(d))
        .replace(/[۰-۹]/g,d=>persian.indexOf(d))
        .replace(/\D/g,"")
        .trim();
}

/* حساب العمر */

let birthDate=null;
let liveTimer=null;

const DAY_MS=86400000;
const HOUR_MS=3600000;
const SECOND_MS=1000;

function makeDate(year,month,day){
    const date=new Date(0);
    date.setFullYear(year,month-1,day);
    date.setHours(0,0,0,0);
    return date;
}

function isValidDate(year,month,day){
    if(year<1900 || year>new Date().getFullYear()) return false;

    const date=makeDate(year,month,day);

    return date.getFullYear()===year &&
           date.getMonth()===month-1 &&
           date.getDate()===day;
}

function calculateAge(){
    const day=Number(normalizeNumbers($("birthDay").value));
    const month=Number(normalizeNumbers($("birthMonth").value));
    const year=Number(normalizeNumbers($("birthYear").value));

    const now=new Date();

    $("errorMessage").textContent="";

    if(!day || !month || !year){
        $("errorMessage").textContent="يرجى إدخال اليوم والشهر والسنة.";
        return;
    }

    if(!isValidDate(year,month,day)){
        $("errorMessage").textContent="تاريخ الميلاد غير صحيح.";
        return;
    }

    const selectedDate=makeDate(year,month,day);

    if(selectedDate>now){
        $("errorMessage").textContent="لا يمكن إدخال تاريخ ميلاد في المستقبل.";
        return;
    }

    birthDate=selectedDate;

    updateAllResults();
    showPage("resultsPage");

    if(liveTimer) clearInterval(liveTimer);
    liveTimer=setInterval(updateAllResults,1000);
}

/* إضافة الأشهر مع مراعاة اختلاف عدد الأيام */

function addMonthsClamped(date,months){
    const result=new Date(date);
    const originalDay=result.getDate();

    result.setDate(1);
    result.setMonth(result.getMonth()+months);

    const lastDay=new Date(
        result.getFullYear(),
        result.getMonth()+1,
        0
    ).getDate();

    result.setDate(Math.min(originalDay,lastDay));

    return result;
}

/* حساب العمر بالسنوات والأشهر والأيام */

function getAge(birth,now){
    let years=now.getFullYear()-birth.getFullYear();

    let yearDate=addMonthsClamped(birth,years*12);

    if(yearDate>now){
        years--;
        yearDate=addMonthsClamped(birth,years*12);
    }

    let months=0;
    let monthDate=new Date(yearDate);

    while(months<11){
        const nextMonth=addMonthsClamped(yearDate,months+1);

        if(nextMonth>now) break;

        months++;
        monthDate=nextMonth;
    }

    const days=Math.floor((now-monthDate)/DAY_MS);

    return {years,months,days};
}

/* تنسيق الأرقام */

const numberFormatter=new Intl.NumberFormat("en",{
    notation:"compact",
    maximumFractionDigits:1
});

function shortNumber(number){
    return numberFormatter.format(number);
}

/* الوقت الذي عشته */

function updateLivedTime(now){
    const milliseconds=Math.max(0,now-birthDate);

    const totalSeconds=Math.floor(milliseconds/SECOND_MS);
    const totalHours=Math.floor(totalSeconds/3600);
    const totalDays=Math.floor(totalSeconds/86400);

    $("livedDays").textContent=shortNumber(totalDays);
    $("livedHours").textContent=shortNumber(totalHours);
    $("livedSeconds").textContent=shortNumber(totalSeconds);
}

/* السنة الكبيسة */

function isLeapYear(year){
    return (year%4===0 && year%100!==0) || year%400===0;
}

/* عيد الميلاد القادم */

function getNextBirthday(birth,now){
    const birthMonth=birth.getMonth();
    const birthDay=birth.getDate();

    function birthdayInYear(year){
        let day=birthDay;

        if(birthMonth===1 && birthDay===29 && !isLeapYear(year)){
            day=28;
        }

        return new Date(year,birthMonth,day,0,0,0,0);
    }

    let next=birthdayInYear(now.getFullYear());

    if(next<=now){
        next=birthdayInYear(now.getFullYear()+1);
    }

    return next;
}

/* العد التنازلي */

function updateCountdown(now){
    const nextBirthday=getNextBirthday(birthDate,now);

    let months=0;
    let cursor=new Date(now);

    while(months<12){
        const nextMonth=addMonthsClamped(cursor,1);

        if(nextMonth>nextBirthday) break;

        cursor=nextMonth;
        months++;
    }

    const remaining=nextBirthday-cursor;
    const days=Math.floor(remaining/DAY_MS);
    const remainingAfterDays=remaining-days*DAY_MS;
    const hours=Math.floor(remainingAfterDays/HOUR_MS);

    $("nextMonths").textContent=months;
    $("nextDays").textContent=days;
    $("nextHours").textContent=hours;
}

/* تحديث النتائج */

function updateAllResults(){
    if(!birthDate) return;

    const now=new Date();
    const age=getAge(birthDate,now);

    $("ageYears").textContent=age.years;
    $("ageMonths").textContent=age.months;
    $("ageDays").textContent=age.days;

    updateLivedTime(now);
    updateCountdown(now);
}

/* اختيار كلية واحدة فقط */

let selectedCollege=null;

const ambitionButtons=document.querySelectorAll(".ambition-field");

ambitionButtons.forEach(button=>{
    button.setAttribute("aria-pressed","false");

    button.addEventListener("click",()=>{
        ambitionButtons.forEach(item=>{
            item.classList.remove("selected");
            item.setAttribute("aria-pressed","false");
        });

        button.classList.add("selected");
        button.setAttribute("aria-pressed","true");

        selectedCollege=button.dataset.field;

        $("ambitionCounter").textContent=
            "الكلية المختارة: "+selectedCollege;
    });
});

/* إدخال تاريخ الميلاد */

/* Map the chosen college to its matching details dataset. */
const collegeFieldIds={
    "الطب والعلوم الصحية":"medicine",
    "الآداب والعلوم الإنسانية":"humanities",
    "اللغات":"languages",
    "التربية":"education",
    "التجارة والاقتصاد":"business",
    "الشريعة والقانون":"law",
    "الإعلام":"media",
    "العلوم العسكرية":"military",
    "البحرية":"marine",
    "الطيران":"aviation",
    "النفط والمعادن":"petroleum",
    "تكنولوجيا المعلومات":"it"
};

function showCollegeDetails(){
    const fieldId=collegeFieldIds[selectedCollege];
    if(!fieldId){
        $("ambitionCounter").textContent="يرجى اختيار كلية أولاً.";
        return;
    }

    window.location.href=`indexs.html?field=${encodeURIComponent(fieldId)}`;
}
[
    $("birthDay"),
    $("birthMonth"),
    $("birthYear")
].forEach(input=>{

    input.addEventListener("input",()=>{
        input.value=normalizeNumbers(input.value);
        $("errorMessage").textContent="";
    });

    input.addEventListener("keydown",event=>{
        if(event.key==="Enter"){
            calculateAge();
        }
    });

});

/* إدارة المؤقت عند إخفاء الصفحة */

document.addEventListener("visibilitychange",()=>{
    if(document.hidden){
        if(liveTimer){
            clearInterval(liveTimer);
            liveTimer=null;
        }
    }else if(birthDate && !liveTimer){
        updateAllResults();
        liveTimer=setInterval(updateAllResults,1000);
    }
});

