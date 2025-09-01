const EMOJIS = [
      '🍎','🍌','🍇','🍓','🍒','🍍','🥝','🍉','🍑','🥥','🫐','🍐',
      '🍔','🍟','🌮','🍕','🥨','🍩','🍪','🍰','🧁','🍫','🍿','🧀',
      '⚽','🏀','🏈','🎾','🏐','🥎','🎱','🏓','🥊','🛼','🚲','🛴'
    ];

    // --- State ---
    let firstCard = null, secondCard = null, lock = false;
    let moves = 0, matches = 0, totalPairs = 0;

    const $grid = document.getElementById('grid');
    const $moves = document.getElementById('moves');
    const $pairs = document.getElementById('pairs');
    const $score = document.getElementById('score');
    const $modal = document.getElementById('modal');
    const $winStats = document.getElementById('winStats');

    // --- Utils ---
    const shuffle = (arr) => {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    };

    const updateHUD = () => {
      $moves.textContent = moves;
      $pairs.textContent = `${matches}/${totalPairs}`;
      const pct = totalPairs ? Math.round((matches / totalPairs) * 100) : 0;
      $score.textContent = pct + '%';
    };

    const makeCard = (symbol, idx) => {
      const btn = document.createElement('button');
      btn.className = 'card';
      btn.setAttribute('aria-label', 'Memory card');
      btn.setAttribute('data-symbol', symbol);
      btn.setAttribute('data-index', idx);

      btn.innerHTML = `
        <div class="card-inner">
          <div class="face back" aria-hidden="true"></div>
          <div class="face front" aria-label="${symbol}">${symbol}</div>
        </div>
      `;

      btn.addEventListener('click', onFlip);
      return btn;
    };

    function onFlip(e){
      const card = e.currentTarget;
      if(lock || card === firstCard || card.classList.contains('matched')) return;

      card.classList.add('flip');

      if(!firstCard){
        firstCard = card; return;
      }

      secondCard = card; lock = true; moves++;
      updateHUD();

      const isMatch = firstCard.dataset.symbol === secondCard.dataset.symbol;
      if(isMatch){
        firstCard.classList.add('matched');
        secondCard.classList.add('matched');
        firstCard.disabled = true; secondCard.disabled = true;
        resetTurn();
        matches++; updateHUD();
        if(matches === totalPairs) onWin();
      } else {
        setTimeout(() => {
          firstCard.classList.remove('flip');
          secondCard.classList.remove('flip');
          resetTurn();
        }, 700);
      }
    }

    const resetTurn = () => { [firstCard, secondCard] = [null, null]; lock = false; };

    // --- Game Setup ---
    function newGame(size = 18){
      // size = number of cards (must be even)
      const pairs = size / 2;
      const symbols = shuffle(EMOJIS.slice(0)).slice(0, pairs);
      const deck = shuffle([...symbols, ...symbols]);

      $grid.innerHTML = '';
      deck.forEach((sym, i) => $grid.appendChild(makeCard(sym, i)));

      totalPairs = pairs; moves = 0; matches = 0; updateHUD();

      // Accessible focus to grid
      setTimeout(() => {
        const first = $grid.querySelector('.card');
        if(first) first.focus();
      }, 0);
    }

    function onWin(){
      const pct = Math.round((matches/totalPairs)*100);
      $winStats.textContent = `Moves: ${moves} • Pairs: ${matches}/${totalPairs} • Score: ${pct}%`;
      $modal.classList.add('show');
      $modal.setAttribute('aria-hidden','false');
    }

    // Controls
    document.getElementById('newGame').addEventListener('click', () => newGame(parseInt(document.getElementById('size').value,10)));
    document.getElementById('size').addEventListener('change', (e) => newGame(parseInt(e.target.value,10)));
    document.getElementById('playAgain').addEventListener('click', () => { $modal.classList.remove('show'); $modal.setAttribute('aria-hidden','true'); newGame(parseInt(document.getElementById('size').value,10));});

    document.getElementById('how').addEventListener('click', (e)=>{
      e.preventDefault();
      alert('Flip two cards. If they match, they stay face-up and you score a pair. Try to finish all pairs in the fewest moves!');
    });

    // Start
    newGame(parseInt(document.getElementById('size').value,10));