let userData = {
    allergies: [],
    dietType: '',
    metrics: {
        age: 30,
        bmi: 23.0,
        glucose: 120,
        bp: 120,
        cholesterol: 180
    }
};

let currentWeightChart = null;

/**
 * Universal Navigator with Motion UI
 */
function navigateTo(pageId) {
    const pages = document.querySelectorAll('.page');
    const currentPage = document.querySelector('.page.active');
    const targetPage = document.getElementById(pageId);

    if (!targetPage) return;

    // Motion UI Transition
    const timeline = gsap.timeline();

    if (currentPage) {
        timeline.to(currentPage, {
            opacity: 0,
            y: -20,
            duration: 0.4,
            ease: "power2.in",
            onComplete: () => {
                currentPage.classList.remove('active');
            }
        });
    }

    timeline.fromTo(targetPage, 
        { display: 'block', opacity: 0, y: 20 },
        { 
            opacity: 1, 
            y: 0, 
            duration: 0.6, 
            ease: "power2.out",
            onStart: () => {
                targetPage.classList.add('active');
                // Re-init icons for dynamic content
                if (window.lucide) lucide.createIcons();
            }
        }
    );
}

/**
 * Skip logic for BMI or other non-mandatory fields
 */
function skipStep(metricId, defaultValue, nextPageId) {
    userData.metrics[metricId] = defaultValue;
    navigateTo(nextPageId);
}

/**
 * Handle Option Toggling (Allergies/Diet)
 */
function toggleOption(el, value, single = false) {
    if (single) {
        const parent = el.parentElement;
        parent.querySelectorAll('.option').forEach(opt => opt.classList.remove('selected'));
        el.classList.add('selected');
        userData.dietType = value;
    } else {
        el.classList.toggle('selected');
        if (el.classList.contains('selected')) {
            userData.allergies.push(value);
        } else {
            userData.allergies = userData.allergies.filter(a => a !== value);
        }
    }
}

/**
 * Dashboard Tab Navigation
 */
function showDashboardTab(tabId) {
    // Update Icons
    document.querySelectorAll('.nav-icon').forEach(icon => icon.classList.remove('active'));
    
    // Update Views
    document.querySelectorAll('.dash-tab-content').forEach(view => {
        view.style.display = 'none';
        view.classList.remove('active');
    });

    if (tabId === 'insights') {
        const icon = document.getElementById('nav-insights');
        if (icon) icon.classList.add('active');
        document.getElementById('view-insights').style.display = 'block';
        document.getElementById('dashSubText').innerText = "Metabolic Insights & Diagnostic Strategy";
        gsap.from('#view-insights > div', { opacity: 0, y: 15, duration: 0.4, stagger: 0.1 });
    } else {
        const icon = document.getElementById('nav-mealplan');
        if (icon) icon.classList.add('active');
        document.getElementById('view-meal-plan').style.display = 'block';
        document.getElementById('dashSubText').innerText = "Personalized 7-Day Nutrition Schedule";
        gsap.from('#view-meal-plan > div', { opacity: 0, y: 15, duration: 0.4 });
    }
}

/**
 * Retake Assessment Logic
 */
function confirmRetake() {
    if (confirm("Are you sure you want to reset your data and retake the assessment?")) {
        // Reset state
        userData = {
            allergies: [],
            dietType: '',
            metrics: { age: 30, bmi: 23.0, glucose: 120, bp: 120, cholesterol: 180 }
        };

        // Reset UI options
        document.querySelectorAll('.option').forEach(opt => opt.classList.remove('selected'));
        
        // Reset Inputs
        const inputs = ['age', 'bmi', 'glucose', 'bp', 'cholesterol'];
        inputs.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = userData.metrics[id];
        });

        // Clear dashboard content to avoid flicker
        document.getElementById('dashDietName').innerText = '...';
        document.getElementById('dashMealPlan').innerHTML = '';

        // Navigate to start
        navigateTo('page-intro');
    }
}

/**
 * PDF Download (Placeholder until API is ready)
 */
function downloadReport() {
    window.open('/api/download-report', '_blank');
}

/**
 * Dashboard population (Professional/Aligned)
 */
function populateDashboard(data) {
    // 1. Text Data
    const dietName = data.diet.replace('_', ' ');
    document.getElementById('dashDietName').innerText = dietName;
    document.getElementById('dashAgeDisplay').innerText = userData.metrics.age;
    
    if (data.accuracy) {
        const accEl = document.getElementById('dashAccuracy');
        if (accEl) accEl.innerText = data.accuracy + "%";
    }

    // Fill the AI Explanation in the purple box
    let explanation = "Based on your health metrics, our AI engine has customized this plan for you.";
    if (userData.metrics.glucose > 140) {
        explanation = "High blood glucose detected. Your plan is optimized with Low-Glycemic Index foods to prevent blood sugar spikes and maintain stable energy Levels.";
    } else if (userData.metrics.cholesterol > 200) {
        explanation = "Elevated cholesterol levels. We've prioritized heart-healthy fats, high fiber, and lean proteins to support lipid profile management.";
    } else if (userData.metrics.bmi > 25) {
        explanation = "BMI indicates a need for calorie optimization. This plan balances nutrient density with caloric control to support healthy metabolic weight.";
    } else {
        explanation = "Your profile is in the healthy range. This balanced plan focuses on sustaining metabolic health and enhancing natural energy through optimal nutrition.";
    }
    
    // Check if dashDietDesc exists (it was added in the previous HTML replace call)
    const descEl = document.getElementById('dashDietDesc');
    if (descEl) descEl.innerText = explanation;

    // Condition Status
    const condEl = document.getElementById('dashBmiCat');
    if (condEl) {
        const bmi = userData.metrics.bmi;
        if (bmi >= 30) condEl.innerText = "Risk Factor: Obese";
        else if (bmi >= 25) condEl.innerText = "Risk Factor: Overweight";
        else if (bmi < 18.5) condEl.innerText = "Risk Factor: Underweight";
        else condEl.innerText = "Normal Range";
    }

    // 2. Meal Plan Matrix (7x3)
    const tbody = document.getElementById('dashMealPlanMatrix');
    if (tbody) {
        tbody.innerHTML = '';
        const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
        days.forEach(day => {
            const dayMeals = data.meal_plan.filter(m => m.Day === day);
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="padding: 1.5rem; border-left: 4px solid var(--primary);"><strong>${day.toUpperCase()}</strong></td>
                <td style="font-size: 0.9rem; font-weight: 500; color: var(--text-main);">${dayMeals.find(m => m.Meal === 'Breakfast')?.Food || '-'}</td>
                <td style="font-size: 0.9rem; font-weight: 500; color: var(--text-main);">${dayMeals.find(m => m.Meal === 'Lunch')?.Food || '-'}</td>
                <td style="font-size: 0.9rem; font-weight: 500; color: var(--text-main);">${dayMeals.find(m => m.Meal === 'Dinner')?.Food || '-'}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    // 3. Lists
    const recUl = document.getElementById('dashRecList');
    recUl.innerHTML = '';
    data.recommended.forEach(food => {
        const li = document.createElement('li');
        li.innerHTML = `<i data-lucide="check-circle-2" style="color: #2ecc71; width: 18px;"></i> ${food['Food Name']}`;
        recUl.appendChild(li);
    });

    const avoidUl = document.getElementById('dashAvoidList');
    avoidUl.innerHTML = '';
    data.avoid.forEach(food => {
        const li = document.createElement('li');
        li.innerHTML = `<i data-lucide="alert-circle" style="color: #e74c3c; width: 18px;"></i> ${food['Food Name']}`;
        avoidUl.appendChild(li);
    });

    if (window.lucide) lucide.createIcons();

    // 4. Charts - Clear existing ones before rendering to prevent drawing artifacts
    renderWeightChart();
    renderNutrientRadarChart(data.nutrients);
    renderBaselineChart(userData.metrics);
}

function renderBaselineChart(metrics) {
    const ctx = document.getElementById('baselineChart').getContext('2d');
    
    // Healthy Averages
    const healthy = { glucose: 100, bp: 120, cholesterol: 170 };

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Glucose', 'Systolic BP', 'Tot. Chol'],
            datasets: [
                {
                    label: 'Personal Metrics',
                    data: [metrics.glucose, metrics.bp, metrics.cholesterol],
                    backgroundColor: '#6c5ce7',
                    borderRadius: 8,
                    barThickness: 30
                },
                {
                    label: 'Healthy Baseline',
                    data: [healthy.glucose, healthy.bp, healthy.cholesterol],
                    backgroundColor: '#f1f2f6',
                    borderRadius: 8,
                    barThickness: 30
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { 
                legend: { 
                    display: true, 
                    position: 'top',
                    labels: { font: { family: 'Outfit', weight: '700' } }
                } 
            },
            scales: {
                y: { 
                    beginAtZero: true,
                    grid: { color: 'rgba(0,0,0,0.02)' },
                    ticks: { font: { family: 'Outfit' } }
                },
                x: { 
                    grid: { display: false },
                    ticks: { font: { family: 'Outfit', weight: '700' } }
                }
            }
        }
    });
}

function renderNutrientRadarChart(nutrients) {
    const ctx = document.getElementById('nutrientRadarChart').getContext('2d');
    
    const labels = Object.keys(nutrients);
    const values = Object.values(nutrients);

    new Chart(ctx, {
        type: 'radar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Recommended Distribution (%)',
                data: values,
                fill: true,
                backgroundColor: 'rgba(108, 92, 231, 0.3)',
                borderColor: '#6c5ce7',
                borderWidth: 2,
                pointBackgroundColor: '#6c5ce7',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#6c5ce7'
            }]
        },
        options: {
            scales: {
                r: {
                    angleLines: { color: 'rgba(0,0,0,0.05)' },
                    grid: { color: 'rgba(0,0,0,0.05)' },
                    suggestedMin: 0,
                    suggestedMax: 100,
                    ticks: { display: false },
                    pointLabels: {
                        font: { family: 'Outfit', size: 12, weight: '700' },
                        color: '#636e72'
                    }
                }
            },
            plugins: { 
                legend: { 
                    display: true, 
                    position: 'bottom',
                    labels: { font: { family: 'Outfit' } }
                } 
            }
        }
    });
}

function renderWeightChart() {
    const ctx = document.getElementById('weightChart').getContext('2d');
    if (currentWeightChart) currentWeightChart.destroy();

    currentWeightChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'],
            datasets: [{
                label: 'Caloric Trend',
                data: [1200, 1350, 1280, 1420, 1310, 1500, 1300],
                borderColor: '#6c5ce7',
                backgroundColor: 'rgba(108, 92, 231, 0.05)',
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 4,
                pointBackgroundColor: '#fff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { display: false },
                x: { 
                    grid: { display: false },
                    ticks: { font: { family: 'Outfit', size: 10 } }
                }
            }
        }
    });
}

/**
 * Prediction Flow
 */
async function startPrediction() {
    // Collect final step values
    userData.metrics.age = parseFloat(document.getElementById('age').value);
    userData.metrics.bmi = parseFloat(document.getElementById('bmi').value);
    userData.metrics.glucose = parseFloat(document.getElementById('glucose').value);
    userData.metrics.bp = parseFloat(document.getElementById('bp').value);
    userData.metrics.cholesterol = parseFloat(document.getElementById('cholesterol').value);

    showLoader(true);
    const loaderText = document.getElementById('loaderText');

    try {
        if (loaderText) loaderText.innerText = "Analyzing Glucose & BP Baselines...";
        await new Promise(r => setTimeout(r, 1000));

        if (loaderText) loaderText.innerText = "Cross-referencing with Model Features...";
        await new Promise(r => setTimeout(r, 1000));

        const response = await fetch('/api/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData.metrics)
        });
        const result = await response.json();

        if (result.error) {
            alert("Analysis Error: " + result.error);
            showLoader(false);
            return;
        }

        if (loaderText) loaderText.innerText = "Generating 7-Day Precision Schedule...";
        await new Promise(r => setTimeout(r, 1000));

        if (loaderText) loaderText.innerText = "Finalizing Clinical Insights...";
        await new Promise(r => setTimeout(r, 800));

        populateDashboard(result);
        showLoader(false);
        navigateTo('page-dashboard');

    } catch (error) {
        console.error("Communication failure:", error);
        showLoader(false);
    }
}

function showLoader(show) {
    const loader = document.getElementById('loader');
    if (show) {
        loader.style.display = 'flex';
        gsap.fromTo(loader, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    } else {
        gsap.to(loader, { opacity: 0, duration: 0.3, onComplete: () => loader.style.display = 'none' });
    }
}
