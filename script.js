document.getElementById('year').textContent = new Date().getFullYear();

const form = document.getElementById('waitlist');
const msg = document.getElementById('form-msg');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button');
    btn.disabled = true;
    btn.textContent = 'Sending...';
    msg.className = 'form-msg';
    msg.textContent = '';
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });
      if (res.ok) {
        form.reset();
        msg.className = 'form-msg ok';
        msg.textContent = "You're on the list. We'll email you at launch with your 25% early-bird price.";
      } else {
        throw new Error('bad response');
      }
    } catch (err) {
      msg.className = 'form-msg err';
      msg.textContent = 'Something went wrong. Please try again in a moment.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Join the waitlist';
    }
  });
}
