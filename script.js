
async function init() {

    // Load scenario data from JSON
    const response = await fetch('./scenarios.json');

    if (!response.ok) {
        throw new Error('Unable to load scenarios');
    }

    const cases = await response.json();

    let index = 0;
    let phase = 0;
    let score = 0;

    const $ = id => document.getElementById(id);

    // Set the total number of questions
    $('progress').max = cases.length * 2;

    // Start the simulation
    $('start').addEventListener('click', () => {

        $('welcome').hidden = true;
        $('simulation').hidden = false;

        render();

    });

    // Display the current scenario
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

        const choices = phase
            ? c.alternatives
            : c.choices;

        const answer = phase
            ? c.balanced
            : c.answer;

        // Create interactive answer buttons
        choices.forEach((choice, i) => {

            const b = document.createElement('button');

            b.textContent = choice;

            b.onclick = () => {

                // Calculate score
                if (i === answer) {
                    score++;
                }

                // Highlight correct and incorrect answers
                [...$('options').children].forEach((el, j) => {

                    el.disabled = true;

                    if (j === answer) {
                        el.classList.add('correct');
                    }

                    if (j === i && i !== answer) {
                        el.classList.add('incorrect');
                    }

                });

                // Display explanatory feedback
                $('feedback').textContent =
                    (i === answer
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

            $('options').append(b);

        });

        $('heading').focus();

    }

    // Navigate between questions and scenarios
    $('next').onclick = () => {

        if (phase === 0) {

            phase = 1;
            render();

        } else if (index < cases.length - 1) {

            index++;
            phase = 0;
            render();

        } else {

            showResults();

        }

    };

    // Display final learning results
    function showResults() {

        $('progress').value = cases.length * 2;

        $('status').textContent = 'Activity complete';

        $('heading').textContent = 'Your results';

        $('scenario').textContent =
            `You answered ${score} of ${cases.length * 2} questions correctly.`;

        $('thought').hidden = true;

        $('question').textContent =
            'Remember: identify the automatic thought, examine the evidence, and consider a balanced alternative.';

        $('options').replaceChildren();

        $('feedback').textContent = '';

        $('next').textContent = 'Try again';

        $('next').onclick = () => location.reload();

        $('heading').focus();

    }

}

// Initialize the application and handle loading errors
init().catch(error => {

    console.error(error);

    document.getElementById('start').disabled = true;

    const message = document.createElement('p');

    message.setAttribute('role', 'alert');

    message.textContent =
        'Unable to load activity. Please refresh the page.';

    document.getElementById('welcome').append(message);

});
