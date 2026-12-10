const letterMagic = new GardenMagic(document.getElementById('magicCanvas'));
const letters = [...document.querySelectorAll('.love-letter')];
const openLettersButton = document.getElementById('openLetters');
const letterProgress = document.getElementById('letterProgress');
const closingMessage = document.getElementById('closingMessage');
const openedLetters = new Set();
let celebrated = false;

function updateLetters() {
  const allOpen = letters.every(letter => letter.open);
  openLettersButton.firstChild.textContent = allOpen ? 'Close all four letters ' : 'Open all four letters ';
  letterProgress.textContent = openedLetters.size === 4
    ? 'Four letters, all for you. ♡'
    : `${openedLetters.size} of 4 little messages opened`;
  if (openedLetters.size === 4 && !celebrated) {
    celebrated = true;
    closingMessage.hidden = false;
    letterMagic.shower();
  }
}

letters.forEach(letter => {
  letter.addEventListener('toggle', () => {
    if (letter.open) {
      openedLetters.add(letter.dataset.letter);
      letter.classList.add('has-been-read');
      letter.querySelector('.read-mark').textContent = '♥';
      const seal = letter.querySelector('.letter-seal').getBoundingClientRect();
      letterMagic.burst(seal.x + seal.width / 2, seal.y + seal.height / 2, 'heart', 14);
    }
    updateLetters();
  });
});

openLettersButton.hidden = false;
openLettersButton.addEventListener('click', () => {
  const shouldOpen = !letters.every(letter => letter.open);
  letters.forEach(letter => { letter.open = shouldOpen; });
});
updateLetters();
window.addEventListener('pagehide', () => letterMagic.clear());
