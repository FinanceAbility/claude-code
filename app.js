// Self-Assessment Tool - Main Application Logic

// Assessment Configuration - Rubric Definition
const assessmentConfig = {
    categories: [
        {
            id: 'communication',
            name: 'Communication Skills',
            description: 'Ability to express ideas clearly and listen effectively',
            weight: 1.0
        },
        {
            id: 'problem_solving',
            name: 'Problem Solving',
            description: 'Analytical thinking and solution-oriented approach',
            weight: 1.0
        },
        {
            id: 'teamwork',
            name: 'Teamwork & Collaboration',
            description: 'Working effectively with others towards common goals',
            weight: 1.0
        },
        {
            id: 'leadership',
            name: 'Leadership',
            description: 'Ability to guide, motivate, and inspire others',
            weight: 1.0
        },
        {
            id: 'adaptability',
            name: 'Adaptability',
            description: 'Flexibility and openness to change',
            weight: 1.0
        },
        {
            id: 'time_management',
            name: 'Time Management',
            description: 'Organizing and prioritizing tasks effectively',
            weight: 1.0
        }
    ],
    questions: [
        {
            id: 'q1',
            category: 'communication',
            text: 'I express my ideas clearly in both written and verbal communication.'
        },
        {
            id: 'q2',
            category: 'communication',
            text: 'I actively listen to others and seek to understand their perspectives.'
        },
        {
            id: 'q3',
            category: 'problem_solving',
            text: 'I approach problems systematically and consider multiple solutions.'
        },
        {
            id: 'q4',
            category: 'problem_solving',
            text: 'I remain calm under pressure and focus on finding solutions.'
        },
        {
            id: 'q5',
            category: 'teamwork',
            text: 'I contribute positively to team discussions and activities.'
        },
        {
            id: 'q6',
            category: 'teamwork',
            text: 'I support my colleagues and help create a positive team environment.'
        },
        {
            id: 'q7',
            category: 'leadership',
            text: 'I take initiative and lead by example.'
        },
        {
            id: 'q8',
            category: 'leadership',
            text: 'I help others develop their skills and reach their potential.'
        },
        {
            id: 'q9',
            category: 'adaptability',
            text: 'I embrace change and adapt quickly to new situations.'
        },
        {
            id: 'q10',
            category: 'adaptability',
            text: 'I remain open to feedback and continuously seek improvement.'
        },
        {
            id: 'q11',
            category: 'time_management',
            text: 'I prioritize tasks effectively and meet deadlines consistently.'
        },
        {
            id: 'q12',
            category: 'time_management',
            text: 'I maintain focus and minimize distractions during work.'
        }
    ],
    ratingScale: [
        { value: 1, label: 'Needs Work' },
        { value: 2, label: 'Developing' },
        { value: 3, label: 'Competent' },
        { value: 4, label: 'Proficient' },
        { value: 5, label: 'Expert' }
    ],
    levelThresholds: [
        { min: 0, max: 40, level: 'Beginner', color: '#ef4444', recommendation: 'Focus on building foundational skills across all areas.' },
        { min: 41, max: 60, level: 'Developing', color: '#f59e0b', recommendation: 'Good progress! Continue developing your strengths while addressing gaps.' },
        { min: 61, max: 80, level: 'Proficient', color: '#10b981', recommendation: 'Strong performance! Focus on mastery in your key areas.' },
        { min: 81, max: 100, level: 'Advanced', color: '#4f46e5', recommendation: 'Excellent! Consider mentoring others and taking on leadership roles.' }
    ]
};

// State Management
let currentStep = 1;
let assessmentData = {
    userInfo: {},
    responses: {},
    reflection: {},
    results: null
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeForm();
    setDefaultDate();
});

// Set default date to today
function setDefaultDate() {
    const dateInput = document.getElementById('assessmentDate');
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
}

// Initialize the assessment form with questions
function initializeForm() {
    const questionsContainer = document.getElementById('assessment-questions');

    assessmentConfig.questions.forEach(question => {
        const category = assessmentConfig.categories.find(c => c.id === question.category);
        const questionHTML = createQuestionCard(question, category);
        questionsContainer.innerHTML += questionHTML;
    });
}

// Create HTML for a single question card
function createQuestionCard(question, category) {
    const ratingOptions = assessmentConfig.ratingScale.map(rating => `
        <div class="rating-option">
            <input type="radio"
                   name="${question.id}"
                   id="${question.id}_${rating.value}"
                   value="${rating.value}">
            <label for="${question.id}_${rating.value}">
                <span class="rating-value">${rating.value}</span>
                <span class="rating-label">${rating.label}</span>
            </label>
        </div>
    `).join('');

    return `
        <div class="question-card" data-question-id="${question.id}">
            <span class="category-tag">${category.name}</span>
            <h3>${question.text}</h3>
            <div class="rating-scale">
                ${ratingOptions}
            </div>
        </div>
    `;
}

// Navigation Functions
function nextStep(fromStep) {
    if (!validateStep(fromStep)) {
        return;
    }

    saveStepData(fromStep);

    document.getElementById(`step-${fromStep}`).classList.remove('active');
    document.getElementById(`step-${fromStep + 1}`).classList.add('active');

    updateProgressBar(fromStep + 1);
    currentStep = fromStep + 1;

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function prevStep(fromStep) {
    document.getElementById(`step-${fromStep}`).classList.remove('active');
    document.getElementById(`step-${fromStep - 1}`).classList.add('active');

    updateProgressBar(fromStep - 1);
    currentStep = fromStep - 1;

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateProgressBar(step) {
    const progressSteps = document.querySelectorAll('.progress-step');
    progressSteps.forEach((el, index) => {
        if (index + 1 <= step) {
            el.classList.add('completed');
        } else {
            el.classList.remove('completed');
        }
    });
}

// Validation Functions
function validateStep(step) {
    switch(step) {
        case 1:
            return validateUserInfo();
        case 2:
            return validateAssessment();
        case 3:
            return true; // Reflection is optional
        default:
            return true;
    }
}

function validateUserInfo() {
    const name = document.getElementById('userName').value.trim();
    if (!name) {
        alert('Please enter your name to continue.');
        document.getElementById('userName').focus();
        return false;
    }
    return true;
}

function validateAssessment() {
    const unanswered = [];

    assessmentConfig.questions.forEach(question => {
        const selected = document.querySelector(`input[name="${question.id}"]:checked`);
        if (!selected) {
            unanswered.push(question.id);
        }
    });

    if (unanswered.length > 0) {
        alert(`Please answer all questions. You have ${unanswered.length} unanswered question(s).`);
        const firstUnanswered = document.querySelector(`[data-question-id="${unanswered[0]}"]`);
        firstUnanswered.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return false;
    }

    return true;
}

// Data Collection Functions
function saveStepData(step) {
    switch(step) {
        case 1:
            assessmentData.userInfo = {
                name: document.getElementById('userName').value.trim(),
                email: document.getElementById('userEmail').value.trim(),
                date: document.getElementById('assessmentDate').value
            };
            break;
        case 2:
            assessmentConfig.questions.forEach(question => {
                const selected = document.querySelector(`input[name="${question.id}"]:checked`);
                if (selected) {
                    assessmentData.responses[question.id] = {
                        value: parseInt(selected.value),
                        category: question.category
                    };
                }
            });
            break;
        case 3:
            assessmentData.reflection = {
                strengths: document.getElementById('strengths').value.trim(),
                improvements: document.getElementById('improvements').value.trim(),
                goals: document.getElementById('goals').value.trim()
            };
            break;
    }
}

// Submit and Calculate Results
function submitAssessment() {
    saveStepData(3);
    calculateResults();
    displayResults();

    document.getElementById('step-3').classList.remove('active');
    document.getElementById('step-4').classList.add('active');
    updateProgressBar(4);
    currentStep = 4;

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Calculate scores based on rubric
function calculateResults() {
    const categoryScores = {};

    // Initialize category scores
    assessmentConfig.categories.forEach(category => {
        categoryScores[category.id] = {
            name: category.name,
            totalScore: 0,
            questionCount: 0,
            maxPossible: 0,
            percentage: 0
        };
    });

    // Aggregate scores by category
    Object.entries(assessmentData.responses).forEach(([questionId, response]) => {
        const category = response.category;
        categoryScores[category].totalScore += response.value;
        categoryScores[category].questionCount += 1;
        categoryScores[category].maxPossible += 5; // Max rating is 5
    });

    // Calculate percentages
    Object.keys(categoryScores).forEach(categoryId => {
        const cat = categoryScores[categoryId];
        cat.percentage = Math.round((cat.totalScore / cat.maxPossible) * 100);
        cat.average = (cat.totalScore / cat.questionCount).toFixed(1);
    });

    // Calculate overall score
    const totalScore = Object.values(categoryScores).reduce((sum, cat) => sum + cat.totalScore, 0);
    const maxScore = Object.values(categoryScores).reduce((sum, cat) => sum + cat.maxPossible, 0);
    const overallPercentage = Math.round((totalScore / maxScore) * 100);

    // Determine level
    const level = assessmentConfig.levelThresholds.find(
        threshold => overallPercentage >= threshold.min && overallPercentage <= threshold.max
    );

    // Generate recommendations
    const recommendations = generateRecommendations(categoryScores, overallPercentage);

    assessmentData.results = {
        categoryScores,
        totalScore,
        maxScore,
        overallPercentage,
        level,
        recommendations
    };
}

// Generate personalized recommendations
function generateRecommendations(categoryScores, overallPercentage) {
    const recommendations = [];

    // Find strengths (top 2 categories)
    const sortedCategories = Object.entries(categoryScores)
        .sort((a, b) => b[1].percentage - a[1].percentage);

    const topCategories = sortedCategories.slice(0, 2);
    const bottomCategories = sortedCategories.slice(-2);

    // Add strength-based recommendations
    topCategories.forEach(([id, data]) => {
        if (data.percentage >= 70) {
            recommendations.push({
                type: 'strength',
                icon: '\u2B50',
                text: `Your ${data.name} skills are strong. Consider mentoring others in this area.`
            });
        }
    });

    // Add improvement-based recommendations
    bottomCategories.forEach(([id, data]) => {
        if (data.percentage < 60) {
            const category = assessmentConfig.categories.find(c => c.id === id);
            recommendations.push({
                type: 'improvement',
                icon: '\uD83D\uDCA1',
                text: `Focus on improving ${data.name}: ${category.description.toLowerCase()}.`
            });
        }
    });

    // Add general recommendations based on overall score
    if (overallPercentage < 50) {
        recommendations.push({
            type: 'action',
            icon: '\uD83C\uDFAF',
            text: 'Consider seeking feedback from colleagues and setting specific development goals.'
        });
    } else if (overallPercentage >= 80) {
        recommendations.push({
            type: 'action',
            icon: '\uD83D\uDE80',
            text: 'You\'re performing well! Consider taking on more challenging responsibilities.'
        });
    }

    // Always add a growth mindset recommendation
    recommendations.push({
        type: 'growth',
        icon: '\uD83C\uDF31',
        text: 'Regular self-assessment helps track progress. Schedule your next review in 3-6 months.'
    });

    return recommendations;
}

// Display results on the page
function displayResults() {
    const results = assessmentData.results;

    // Update overall score
    document.getElementById('overall-score-value').textContent = results.overallPercentage + '%';

    const levelBadge = document.getElementById('overall-level');
    levelBadge.textContent = results.level.level;
    levelBadge.style.background = results.level.color;

    // Update category scores
    const categoryContainer = document.getElementById('category-scores');
    categoryContainer.innerHTML = '<h3>Scores by Category</h3>';

    Object.entries(results.categoryScores).forEach(([id, data]) => {
        const color = getScoreColor(data.percentage);
        categoryContainer.innerHTML += `
            <div class="category-item">
                <span class="category-name">${data.name}</span>
                <div class="category-bar">
                    <div class="category-fill" style="width: ${data.percentage}%; background: ${color};"></div>
                </div>
                <span class="category-score">${data.percentage}%</span>
            </div>
        `;
    });

    // Update recommendations
    const recsContainer = document.getElementById('recommendations');
    recsContainer.innerHTML = '<h3>\uD83D\uDCCB Personalized Recommendations</h3>';

    results.recommendations.forEach(rec => {
        recsContainer.innerHTML += `
            <div class="recommendation-item">
                <span class="recommendation-icon">${rec.icon}</span>
                <span class="recommendation-text">${rec.text}</span>
            </div>
        `;
    });
}

// Get color based on score percentage
function getScoreColor(percentage) {
    if (percentage >= 80) return '#4f46e5';
    if (percentage >= 60) return '#10b981';
    if (percentage >= 40) return '#f59e0b';
    return '#ef4444';
}

// Restart assessment
function restartAssessment() {
    // Reset data
    assessmentData = {
        userInfo: {},
        responses: {},
        reflection: {},
        results: null
    };

    // Reset form fields
    document.getElementById('userName').value = '';
    document.getElementById('userEmail').value = '';
    setDefaultDate();
    document.getElementById('strengths').value = '';
    document.getElementById('improvements').value = '';
    document.getElementById('goals').value = '';

    // Reset radio buttons
    document.querySelectorAll('input[type="radio"]').forEach(radio => {
        radio.checked = false;
    });

    // Go back to step 1
    document.querySelectorAll('.step').forEach(step => step.classList.remove('active'));
    document.getElementById('step-1').classList.add('active');
    updateProgressBar(1);
    currentStep = 1;

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// PDF Generation
function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const results = assessmentData.results;
    const userInfo = assessmentData.userInfo;
    const reflection = assessmentData.reflection;

    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    let yPos = 20;

    // Helper function to add text with word wrap
    function addWrappedText(text, x, y, maxWidth, lineHeight = 7) {
        const lines = doc.splitTextToSize(text, maxWidth);
        lines.forEach(line => {
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
            doc.text(line, x, y);
            y += lineHeight;
        });
        return y;
    }

    // Title
    doc.setFontSize(24);
    doc.setTextColor(79, 70, 229);
    doc.text('Self-Assessment Report', pageWidth / 2, yPos, { align: 'center' });
    yPos += 15;

    // User Info
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Name: ${userInfo.name}`, margin, yPos);
    yPos += 7;
    if (userInfo.email) {
        doc.text(`Email: ${userInfo.email}`, margin, yPos);
        yPos += 7;
    }
    doc.text(`Date: ${formatDate(userInfo.date)}`, margin, yPos);
    yPos += 15;

    // Divider
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 10;

    // Overall Score Section
    doc.setFontSize(18);
    doc.setTextColor(79, 70, 229);
    doc.text('Overall Score', margin, yPos);
    yPos += 10;

    doc.setFontSize(36);
    doc.setTextColor(results.level.color.replace('#', '').match(/.{2}/g).map(x => parseInt(x, 16)));
    doc.text(`${results.overallPercentage}%`, margin, yPos);

    doc.setFontSize(14);
    doc.text(`Level: ${results.level.level}`, margin + 50, yPos - 5);
    yPos += 15;

    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    yPos = addWrappedText(results.level.recommendation, margin, yPos, pageWidth - 2 * margin);
    yPos += 10;

    // Category Scores Section
    doc.setFontSize(16);
    doc.setTextColor(31, 41, 55);
    doc.text('Scores by Category', margin, yPos);
    yPos += 10;

    doc.setFontSize(11);
    Object.entries(results.categoryScores).forEach(([id, data]) => {
        if (yPos > 260) {
            doc.addPage();
            yPos = 20;
        }

        doc.setTextColor(60, 60, 60);
        doc.text(`${data.name}:`, margin, yPos);

        // Draw progress bar
        const barWidth = 80;
        const barHeight = 6;
        const barX = 90;

        // Background bar
        doc.setFillColor(229, 231, 235);
        doc.rect(barX, yPos - 5, barWidth, barHeight, 'F');

        // Filled bar
        const color = getScoreColor(data.percentage);
        const rgb = color.replace('#', '').match(/.{2}/g).map(x => parseInt(x, 16));
        doc.setFillColor(rgb[0], rgb[1], rgb[2]);
        doc.rect(barX, yPos - 5, (barWidth * data.percentage) / 100, barHeight, 'F');

        // Score text
        doc.text(`${data.percentage}%`, barX + barWidth + 5, yPos);
        yPos += 12;
    });
    yPos += 5;

    // Recommendations Section
    if (yPos > 220) {
        doc.addPage();
        yPos = 20;
    }

    doc.setFontSize(16);
    doc.setTextColor(31, 41, 55);
    doc.text('Recommendations', margin, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    results.recommendations.forEach(rec => {
        if (yPos > 260) {
            doc.addPage();
            yPos = 20;
        }
        yPos = addWrappedText(`* ${rec.text}`, margin, yPos, pageWidth - 2 * margin);
        yPos += 3;
    });
    yPos += 10;

    // Self-Reflection Section
    if (reflection.strengths || reflection.improvements || reflection.goals) {
        if (yPos > 200) {
            doc.addPage();
            yPos = 20;
        }

        doc.setFontSize(16);
        doc.setTextColor(31, 41, 55);
        doc.text('Self-Reflection', margin, yPos);
        yPos += 10;

        doc.setFontSize(10);
        doc.setTextColor(60, 60, 60);

        if (reflection.strengths) {
            doc.setFontSize(11);
            doc.setTextColor(31, 41, 55);
            doc.text('Strengths:', margin, yPos);
            yPos += 6;
            doc.setFontSize(10);
            doc.setTextColor(60, 60, 60);
            yPos = addWrappedText(reflection.strengths, margin, yPos, pageWidth - 2 * margin);
            yPos += 8;
        }

        if (reflection.improvements) {
            if (yPos > 250) {
                doc.addPage();
                yPos = 20;
            }
            doc.setFontSize(11);
            doc.setTextColor(31, 41, 55);
            doc.text('Areas for Improvement:', margin, yPos);
            yPos += 6;
            doc.setFontSize(10);
            doc.setTextColor(60, 60, 60);
            yPos = addWrappedText(reflection.improvements, margin, yPos, pageWidth - 2 * margin);
            yPos += 8;
        }

        if (reflection.goals) {
            if (yPos > 250) {
                doc.addPage();
                yPos = 20;
            }
            doc.setFontSize(11);
            doc.setTextColor(31, 41, 55);
            doc.text('Goals:', margin, yPos);
            yPos += 6;
            doc.setFontSize(10);
            doc.setTextColor(60, 60, 60);
            yPos = addWrappedText(reflection.goals, margin, yPos, pageWidth - 2 * margin);
        }
    }

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(
            `Generated on ${formatDate(new Date().toISOString().split('T')[0])} | Page ${i} of ${pageCount}`,
            pageWidth / 2,
            285,
            { align: 'center' }
        );
    }

    // Save the PDF
    const fileName = `Self-Assessment_${userInfo.name.replace(/\s+/g, '_')}_${userInfo.date}.pdf`;
    doc.save(fileName);
}

// Format date for display
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}
