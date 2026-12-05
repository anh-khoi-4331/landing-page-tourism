document.addEventListener('DOMContentLoaded', () => {
  const feedbackForm = document.getElementById('feedback-form');
  const feedbackSuccess = document.getElementById('feedback-success');

  if (feedbackForm && feedbackSuccess) {
    feedbackForm.addEventListener('submit', (event) => {
      event.preventDefault();
      feedbackSuccess.classList.remove('hidden');
      feedbackForm.reset();
    });
  }
});
