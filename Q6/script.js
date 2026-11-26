const API_URL = 'https://v2.jokeapi.dev/joke/Any?type=twopart';
 
const setupEl = document.getElementById('setup');
const punchlineEl = document.getElementById('punchline');
const jokeBtn = document.getElementById('jokeBtn');
 
async function getJoke() {
  jokeBtn.disabled = true;
  setupEl.textContent = 'Loading...';
  punchlineEl.textContent = '';
 
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error('Server error: ' + response.status);
    }
    const data = await response.json();
    if (data.error || typeof data.setup !== 'string' || typeof data.delivery !== 'string') {
      throw new Error('The joke service returned an unexpected response.');
    }
    setupEl.textContent = data.setup;
    punchlineEl.textContent = data.delivery;
  } catch (error) {
    setupEl.textContent = 'Could not load a joke. Please check your internet and try again.';
    console.error(error);
  } finally {
    jokeBtn.disabled = false;
  }
}
 
jokeBtn.addEventListener('click', getJoke);
getJoke();   // show one joke when the page loads
