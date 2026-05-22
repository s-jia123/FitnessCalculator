/**
 * MacroPulse - 健身宏量营养素计算器
 * 基于 Mifflin-St Jeor 公式，纯客户端计算
 */

/* ---- Calculation Engine ---- */

function getBMR(gender, weightKg, heightCm, age) {
    if (gender === "male") {
        return 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
    } else {
        return 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
    }
}

function getActivityMultiplier(workoutsPerWeek) {
    if (workoutsPerWeek <= 0) return 1.200;
    if (workoutsPerWeek <= 2) return 1.375;
    if (workoutsPerWeek <= 4) return 1.550;
    if (workoutsPerWeek <= 6) return 1.725;
    return 1.900;
}

function calculateMacros(gender, age, weightKg, heightCm, goal, workoutsPerWeek) {
    var bmr = getBMR(gender, weightKg, heightCm, age);
    var activityMult = getActivityMultiplier(workoutsPerWeek);
    var tdee = bmr * activityMult;

    var dailyCalories = goal === "cut" ? tdee - 400 : tdee + 400;

    var proteinPerKg = goal === "cut" ? 2.2 : 1.8;
    var fatPct = 0.25;

    var proteinG = weightKg * proteinPerKg;
    var proteinKcal = proteinG * 4;

    var fatKcal = dailyCalories * fatPct;
    var fatG = fatKcal / 9;

    var carbsKcal = dailyCalories - proteinKcal - fatKcal;
    var carbsG = carbsKcal / 4;

    // Calculate percentages
    var proteinPct = (proteinKcal / dailyCalories) * 100;
    var fatPctCal = (fatKcal / dailyCalories) * 100;
    var carbsPct = (carbsKcal / dailyCalories) * 100;

    return {
        bmr: Math.round(bmr),
        tdee: Math.round(tdee),
        daily_calories: Math.round(dailyCalories),
        protein_g: Math.round(proteinG),
        fat_g: Math.round(fatG),
        carbs_g: Math.max(Math.round(carbsG), 0),
        protein_pct: Math.round(proteinPct),
        fat_pct: Math.round(fatPctCal),
        carbs_pct: Math.round(carbsPct),
    };
}

/* ---- Ring Progress Helper ---- */
function updateRing(ringId, pct) {
    var ring = document.getElementById(ringId);
    if (!ring) return;
    var circumference = 2 * Math.PI * 52; // r=52
    var offset = circumference * (1 - pct / 100);
    ring.setAttribute("stroke-dasharray", (circumference * pct / 100) + " " + circumference);
    ring.setAttribute("stroke-dashoffset", "0");
}

/* ---- Main Event Handler ---- */
document.getElementById("calculate-btn").addEventListener("click", function(event) {
    event.preventDefault();

    try {
        var gender = document.querySelector("input[name=\"gender\"]:checked").value;
        var age = parseInt(document.getElementById("age-input").value) || 25;
        var height = parseFloat(document.getElementById("height-input").value) || 170;
        var weight = parseFloat(document.getElementById("weight-input").value) || 70;
        var workouts = parseInt(document.getElementById("workouts-slider").value);
        var goal = document.querySelector("input[name=\"goal\"]:checked").value;

        var data = calculateMacros(gender, age, weight, height, goal, workouts);

        // Stats
        document.getElementById("bmr-value").innerText = data.bmr.toLocaleString();
        document.getElementById("tdee-value").innerText = data.tdee.toLocaleString();

        // Hero
        document.getElementById("total-calories").innerText = data.daily_calories.toLocaleString();

        // Macro rings
        document.getElementById("carbs-g").innerText = data.carbs_g;
        document.getElementById("protein-g").innerText = data.protein_g;
        document.getElementById("fat-g").innerText = data.fat_g;

        // Ring progress bars
        updateRing("ring-carbs", data.carbs_pct);
        updateRing("ring-protein", data.protein_pct);
        updateRing("ring-fat", data.fat_pct);

        // Ring percentage labels
        document.querySelector(".ring-card:nth-child(1) .ring-pct").innerText = data.carbs_pct + "%";
        document.querySelector(".ring-card:nth-child(2) .ring-pct").innerText = data.protein_pct + "%";
        document.querySelector(".ring-card:nth-child(3) .ring-pct").innerText = data.fat_pct + "%";

        // Ratio bar
        document.querySelector(".ratio-carbs").style.width = data.carbs_pct + "%";
        document.querySelector(".ratio-protein").style.width = data.protein_pct + "%";
        document.querySelector(".ratio-fat").style.width = data.fat_pct + "%";

        // Ratio legend
        var legendItems = document.querySelectorAll(".legend-item");
        if (legendItems[0]) legendItems[0].childNodes[1].textContent = " 碳水 " + data.carbs_pct + "%";
        if (legendItems[1]) legendItems[1].childNodes[1].textContent = " 蛋白质 " + data.protein_pct + "%";
        if (legendItems[2]) legendItems[2].childNodes[1].textContent = " 脂肪 " + data.fat_pct + "%";

    } catch (error) {
        console.error(error);
        alert("抱歉，计算出错。请确保所有数字已正确填写！");
    }
});

/* ---- Workout Slider Live Display ---- */
document.getElementById("workouts-slider").addEventListener("input", function() {
    var val = parseInt(this.value);
    var display = document.getElementById("workouts-display");
    if (display) {
        display.innerText = val + " 天";
    }
});
