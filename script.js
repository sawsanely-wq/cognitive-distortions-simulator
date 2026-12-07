
async function init() {

    // Load scenario data
    const response = await fetch('./scenarios.json');

    if (!response.ok) {
        throw new Error('Unable to load scenarios');
    }

    const cases = await response.json();
    const $ = id => document.getElementById(id);

    // Initialize learning data
    let index = 0;
    let phase = 0;
    let score = 0;
    let distortionScore = 0;
    let balancedScore = 0;

    const userAnswers = [];

// Local Storage Configuration
const STORAGE_KEY = 'cognitiveSimulatorHistory';

function loadHistory() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const history = saved ? JSON.parse(saved) : [];
        return Array.isArray(history) ? history : [];
    } catch (error) {
        console.error('Unable to load history:', error);
        return [];
    }
}

function saveHistory(history) {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(history)
        );
        return true;
    } catch (error) {
        console.error('Unable to save history:', error);
        return false;
    }
}

let learningHistory = loadHistory();

    $('progress').max = cases.length * 2;

    // Start simulation
    $('start').addEventListener('click', () => {
        $('welcome').hidden = true;
        $('simulation').hidden = false;
        render();
    });

    // Render current question
    function render() {

        const c = cases[index];

        $('status').textContent =
            `Scenario ${index + 1} of ${cases.length} · Step ${phase + 1} of 2`;

        $('progress').value = index * 2 + phase;

        $('heading').textContent = c.title;
        $('scenario').textContent = c.scenario;
        $('thought').textContent = '“' + c.thought + '”';

        $('question').textContent = phase
            ? 'Which alternative thought is most balanced?'
            : 'Which cognitive distortion is most evident?';

        $('feedback').textContent = '';
        $('next').hidden = true;
        $('options').replaceChildren();

        const choices = phase ? c.alternatives : c.choices;
        const answer = phase ? c.balanced : c.answer;

        choices.forEach((choice, i) => {

            const button = document.createElement('button');

            button.textContent = choice;

            button.onclick = () => {

                const isCorrect = i === answer;

                // Track performance
                if (isCorrect) {

                    score++;

                    if (phase === 0) {
                        distortionScore++;
                    } else {
                        balancedScore++;
                    }
                }

                // Store learner responses
                userAnswers.push({
                    scenario: c.title,
                    question: $('question').textContent,
                    selected: choice,
                    correctAnswer: choices[answer],
                    isCorrect: isCorrect,
                    explanation: phase
                        ? 'A balanced thought acknowledges uncertainty without extreme conclusions.'
                        : c.explanation
                });

                // Highlight answers
                [...$('options').children].forEach((el, j) => {

                    el.disabled = true;

                    if (j === answer) {
                        el.classList.add('correct');
                    }

                    if (j === i && !isCorrect) {
                        el.classList.add('incorrect');
                    }

                });

                // Provide immediate feedback
                $('feedback').textContent =
                    (isCorrect
                        ? 'Correct. '
                        : 'Not quite. Correct answer: ' +
                          choices[answer] + '. ') +

                    (phase
                        ? 'A balanced thought acknowledges uncertainty and difficulty without extreme conclusions.'
                        : c.explanation);

                $('progress').value = index * 2 + phase + 1;

                $('next').hidden = false;
                $('next').focus();

            };

            $('options').append(button);

        });

        $('heading').focus();

    }

    // Navigate through the simulation
    $('next').onclick = () => {

        if (phase === 0) {

            phase = 1;
            render();

        } else if (index < cases.length - 1) {

            index++;
            phase = 0;
            render();

        } else {

            showDashboard();

        }

    };

    // Generate learning analytics
    function showDashboard() {

        const total = cases.length * 2;

        const overallPercent =
            Math.round((score / total) * 100);

        const distortionPercent =
            Math.round((distortionScore / cases.length) * 100);

        const balancedPercent =
            Math.round((balancedScore / cases.length) * 100);

// Record completed learning attempt
const attempt = {
    date: new Date().toISOString(),
    totalQuestions: total,
    correctAnswers: score,
    incorrectAnswers: total - score,
    overallScore: overallPercent,
    distortionScore: distortionPercent,
    balancedScore: balancedPercent
};

// Add attempt to learning history
learningHistory.push(attempt);

// Save history in browser storage
const savedSuccessfully = saveHistory(learningHistory);

if (!savedSuccessfully) {
    console.warn('Learning history could not be saved.');
}

        // Display dashboard
        $('simulation').hidden = true;
        $('dashboard').hidden = false;

        // Overall score
        $('overall-score').textContent =
            overallPercent + '%';

        $('score-summary').textContent =
            `You answered ${score} out of ${total} questions correctly.`;

        // Circular score visualization
        $('score-circle').style.background =
            `conic-gradient(
                #6342ac ${overallPercent}%,
                #e9e4f4 ${overallPercent}%
            )`;

        // Statistics
        $('total-questions').textContent = total;
        $('correct-count').textContent = score;
        $('incorrect-count').textContent = total - score;

        // Learning objective performance
        $('distortion-percent').textContent =
            distortionPercent + '%';

        $('balanced-percent').textContent =
            balancedPercent + '%';

        $('distortion-bar').value = distortionPercent;
        $('balanced-bar').value = balancedPercent;

        // Personalized learning feedback
        if (distortionPercent >= 80 &&
            balancedPercent >= 80) {

            $('strength-feedback').textContent =
                'Strong performance in both identifying cognitive distortions and selecting balanced thoughts.';

            $('improvement-feedback').textContent =
                'Continue practicing with more complex real-life scenarios.';

        } else if (distortionPercent > balancedPercent) {

            $('strength-feedback').textContent =
                'Identifying cognitive distortions was your stronger skill in this activity.';

            $('improvement-feedback').textContent =
                'Focus on developing realistic and balanced alternative thoughts.';

        } else if (balancedPercent > distortionPercent) {

            $('strength-feedback').textContent =
                'Selecting balanced thoughts was your stronger skill in this activity.';

            $('improvement-feedback').textContent =
                'Practice distinguishing between different cognitive distortion categories.';

        } else {

            $('strength-feedback').textContent =
                'Your performance was similar across both learning objectives.';

            $('improvement-feedback').textContent =
                'Review both cognitive distortion categories and balanced thinking strategies.';

        }

        // Dynamic learning recommendations
        const recommendations = [];

        if (distortionPercent < 80) {
            recommendations.push(
                'Review the definitions and examples of cognitive distortions.'
            );
        }

        if (balancedPercent < 80) {
            recommendations.push(
                'Practice examining evidence and generating balanced alternative thoughts.'
            );
        }

        if (overallPercent < 100) {
            recommendations.push(
                'Review your incorrect answers and their explanations.'
            );
        }

        if (overallPercent >= 80) {
            recommendations.push(
                'Apply your knowledge to more complex academic and everyday scenarios.'
            );
        }

        recommendations.push(
            'Repeat the simulation to reinforce your learning.'
        );

        const list = document.createElement('ul');

        recommendations.forEach(item => {

            const li = document.createElement('li');
            li.textContent = item;
            list.append(li);

        });

        $('recommendations').replaceChildren(list);

       renderHistory();
$('dashboard-heading').focus();

    }

// Display learning history
function renderHistory() {

    const count = learningHistory.length;

    $('attempt-count').textContent = count;

    const bestScore = count
        ? Math.max(...learningHistory.map(a => a.overallScore))
        : 0;

    $('best-score').textContent = bestScore + '%';

    // Calculate score improvement
    const change = count > 1
        ? learningHistory[count - 1].overallScore -
          learningHistory[0].overallScore
        : 0;

    $('improvement').textContent = count > 1
        ? (change > 0 ? '+' : '') + change + ' pp'
        : '—';

    $('history-chart').replaceChildren();
    $('attempt-history').replaceChildren();

    if (!count) {

        $('attempt-history').textContent =
            'No saved attempts yet.';

        return;
    }

    learningHistory.forEach((attempt, i) => {

        // Create progress chart
        const chartRow = document.createElement('div');

        chartRow.className = 'history-chart-row';

        const label = document.createElement('p');

        label.textContent =
            `Attempt ${i + 1}: ${attempt.overallScore}%`;

        const bar = document.createElement('progress');

        bar.max = 100;

        bar.value = attempt.overallScore;

        bar.setAttribute(
            'aria-label',
            `Attempt ${i + 1} score`
        );

        chartRow.append(label, bar);

        $('history-chart').append(chartRow);

        // Create attempt history card
        const card = document.createElement('article');

        card.className = 'history-card';

        const heading = document.createElement('h4');

        heading.textContent = `Attempt ${i + 1}`;

        const date = document.createElement('p');

        date.textContent =
            new Date(attempt.date).toLocaleString();

        const result = document.createElement('p');

        result.textContent =
            `Score: ${attempt.overallScore}% — ` +
            `${attempt.correctAnswers} of ` +
            `${attempt.totalQuestions} correct`;

        card.append(heading, date, result);

        $('attempt-history').append(card);

    });

}

// Clear saved learning history
$('clear-history').onclick = () => {

    if (confirm('Delete all saved learning history?')) {

        if (saveHistory([])) {

            learningHistory = [];

            renderHistory();

        } else {

            alert('Unable to clear learning history.');

        }

    }

};

    // Review learner responses
    $('review').onclick = () => {

        $('review-section').hidden = false;
        $('review-list').replaceChildren();

        userAnswers.forEach((answer, i) => {

            const card = document.createElement('article');

            card.className = answer.isCorrect
                ? 'review-card correct-review'
                : 'review-card incorrect-review';

            const heading = document.createElement('h4');

            heading.textContent =
                `${i + 1}. ${answer.scenario}`;

            card.append(heading);

            const details = [
                answer.question,
                `Your answer: ${answer.selected}`,
                `Correct answer: ${answer.correctAnswer}`,
                answer.isCorrect ? 'Result: Correct' : 'Result: Incorrect',
                answer.explanation
            ];

            details.forEach(detail => {

                const p = document.createElement('p');
                p.textContent = detail;
                card.append(p);

            });

            $('review-list').append(card);

        });

        $('review-heading').focus();

    };

    // Restart simulation
    $('restart').onclick = () => {
        location.reload();
    };

}

// Initialize application
init().catch(error => {

    console.error(error);

    document.getElementById('start').disabled = true;

    const message = document.createElement('p');

    message.setAttribute('role', 'alert');

    message.textContent =
        'Unable to load activity. Please refresh the page.';

    document.getElementById('welcome').append(message);

});
