// Verbatim from resources/views/assessments/show.blade.php (@push scripts / styles): the form is driven by this plain script.
export const SHOW_SCRIPT = `document.addEventListener('DOMContentLoaded', function() {
    const form          = document.getElementById('assessmentForm');
    const slug          = __SLUG__;
    const totalQuestions = __TOTAL__;
    const progressBar   = document.getElementById('progressBar');
    const progressText  = document.getElementById('progressText');
    const answeredCount = document.getElementById('answeredCount');
    const submitWarning = document.getElementById('submitWarning');
    const submitBtn     = document.getElementById('submitBtn');

    function countAnswered() {
        if (slug === 'career-fit') {
            // For career-fit, progress = number of checkboxes that are checked (any interaction counts as answered)
            // We track answered cards via data attribute
            return document.querySelectorAll('.question-card.answered').length;
        }
        if (slug === 'work-values') {
            // All radio groups have a default value of 3, so all are "answered"
            return totalQuestions;
        }
        return document.querySelectorAll('.answer-input:checked').length;
    }

    function updateProgress() {
        const answered   = countAnswered();
        const percentage = slug === 'work-values'
            ? 100
            : Math.round((answered / totalQuestions) * 100);

        progressBar.style.width = percentage + '%';
        progressText.textContent = percentage + '%';
        answeredCount.textContent = slug === 'work-values' ? totalQuestions : answered;
    }

    // Career-fit: checkbox visual feedback
    if (slug === 'career-fit') {
        document.querySelectorAll('label.question-card').forEach(label => {
            const cb = label.querySelector('input[type="checkbox"]');
            const icon = label.querySelector('.check-icon');
            const box  = label.querySelector('.checkbox-icon');

            cb.addEventListener('change', function() {
                if (this.checked) {
                    label.classList.add('answered');
                    icon && icon.classList.remove('hidden');
                    box && box.classList.add('bg-brand-gold', 'border-brand-gold');
                } else {
                    label.classList.remove('answered');
                    icon && icon.classList.add('hidden');
                    box && box.classList.remove('bg-brand-gold', 'border-brand-gold');
                }
                updateProgress();
            });
        });
    }

    // Work-values: highlight selected radio
    if (slug === 'work-values') {
        updateProgress(); // all pre-selected
        document.querySelectorAll('.answer-input').forEach(input => {
            input.addEventListener('change', function() {
                const card = this.closest('.question-card');
                card.classList.add('border-brand-gold');
            });
        });
    }

    // Standard Likert inputs (holland/mbti/mi)
    if (slug !== 'career-fit' && slug !== 'work-values') {
        document.querySelectorAll('.answer-input').forEach(input => {
            input.addEventListener('change', function() {
                updateProgress();
                const card = this.closest('.question-card');
                card.classList.add('border-r-4', 'border-brand-gold');
                const currentIndex = parseInt(card.dataset.index);
                const nextCard = document.querySelector(\`.question-card[data-index="\${currentIndex + 1}"]\`);
                if (nextCard) {
                    const isNextAnswered = Array.from(nextCard.querySelectorAll('.answer-input')).some(i => i.checked);
                    if (!isNextAnswered) {
                        setTimeout(() => nextCard.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
                    }
                }
            });
        });
    }

    // Form validation on submit
    form.addEventListener('submit', function(e) {
        if (slug === 'work-values') return; // always valid (defaults set)

        if (slug === 'career-fit') return; // checkboxes are optional by design

        const answered = document.querySelectorAll('.answer-input:checked').length;
        if (answered < totalQuestions) {
            e.preventDefault();
            submitWarning.classList.remove('hidden');
            const cards = document.querySelectorAll('.question-card');
            for (let card of cards) {
                const isAnswered = Array.from(card.querySelectorAll('.answer-input')).some(i => i.checked);
                if (!isAnswered) {
                    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    card.classList.add('ring-2', 'ring-red-400');
                    setTimeout(() => card.classList.remove('ring-2', 'ring-red-400'), 2000);
                    break;
                }
            }
        }
    });

    updateProgress();
});`;

export const SHOW_STYLES = `    .question-card {
        transition: all 0.3s ease;
    }
    .question-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 40px rgba(0,0,0,0.1);
    }
    
    /* Custom radio button styling */
    .peer:checked ~ div {
        border-color: #F8C524;
        background-color: rgba(248, 197, 36, 0.1);
    }
    .peer:checked ~ div > div {
        border-color: #F8C524;
        background-color: #F8C524;
    }
    .peer:checked ~ div > div > span {
        color: white;
    }`;
