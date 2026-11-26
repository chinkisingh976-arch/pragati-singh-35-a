const API = 'http://universities.hipolabs.com/search?country=';
 
const input = document.getElementById('countryInput');
const searchBtn = document.getElementById('searchBtn');
const statusEl = document.getElementById('status');
const table = document.getElementById('resultTable');
const tbody = document.getElementById('tbody');
const searchForm = document.getElementById('searchForm');
 
async function searchUniversities() {
  const country = input.value.trim();
  table.hidden = true;
  tbody.replaceChildren();

  if (country === '') {
    statusEl.textContent = 'Please enter a country name.';
    return;
  }
 
  searchBtn.disabled = true;
  statusEl.textContent = 'Loading...';
 
  try {
    const response = await fetch(API + encodeURIComponent(country));
    if (!response.ok) {
      throw new Error('Server error: ' + response.status);
    }
    const universities = await response.json();
    if (!Array.isArray(universities)) {
      throw new Error('The university service returned an unexpected response.');
    }
 
    if (universities.length === 0) {
      statusEl.textContent = 'No universities found for "' + country + '".';
      return;
    }
 
    universities.forEach(function (uni, index) {
      const tr = document.createElement('tr');
 
      const tdNo = document.createElement('td');
      tdNo.textContent = index + 1;
 
      const tdName = document.createElement('td');
      tdName.textContent = uni.name;
 
      const tdWeb = document.createElement('td');
      if (uni.web_pages && uni.web_pages.length > 0) {
        try {
          const website = new URL(uni.web_pages[0]);
          if (website.protocol === 'https:' || website.protocol === 'http:') {
            const a = document.createElement('a');
            a.href = website.href;
            a.textContent = website.href;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            tdWeb.appendChild(a);
          } else {
            tdWeb.textContent = 'N/A';
          }
        } catch (error) {
          tdWeb.textContent = 'N/A';
        }
      } else {
        tdWeb.textContent = 'N/A';
      }
 
      const tdState = document.createElement('td');
      tdState.textContent = uni['state-province'] ? uni['state-province'] : 'N/A';
 
      tr.append(tdNo, tdName, tdWeb, tdState);
      tbody.appendChild(tr);
    });
 
    statusEl.textContent = universities.length + ' universities found in ' + country + '.';
    table.hidden = false;
  } catch (error) {
    statusEl.textContent = 'Something went wrong. Check your internet connection and try again.';
    console.error(error);
  } finally {
    searchBtn.disabled = false;
  }
}
 
searchForm.addEventListener('submit', function (event) {
  event.preventDefault();
  searchUniversities();
});
