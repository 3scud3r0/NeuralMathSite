export function investigationMarkup(guide) {
  const correctFirst = guide.question.length % 2 === 0;
  const options = correctFirst ? [guide.correct, guide.other] : [guide.other, guide.correct];
  return `<div class="investigation">
    <div class="investigation-header">
      <span class="investigation-label">EXPERIMENTO GUIADO</span>
      <h4>${guide.title}</h4>
      <p>${guide.question}</p>
    </div>
    <form>
      <fieldset class="investigation-options"><legend>Registre uma previsão</legend>
        ${options.map(value => `<label><input type="radio" name="prediction" value="${value === guide.correct ? 'supported' : 'other'}"> ${value}</label>`).join('')}
      </fieldset>
      <div class="investigation-cases">
        ${guide.cases.map((item, i) => `<button type="button" class="secondary-button" data-trial="${i}" disabled>${i ? 'B' : 'A'} · ${item.label}</button>`).join('')}
      </div>
    </form>
    <div class="investigation-data" hidden></div>
    <p class="investigation-feedback" role="status"></p>
  </div>`;
}

export function bindInvestigation(container, guide, runTrial) {
  const trials = container.querySelectorAll('[data-trial]');
  const data = container.querySelector('.investigation-data');
  const feedback = container.querySelector('.investigation-feedback');
  const outcomes = new Map();
  container.querySelector('form').addEventListener('submit', event => event.preventDefault());
  container.querySelector('form').addEventListener('change', () => {
    for (const btn of trials) btn.disabled = false;
    if (outcomes.size === 2) compare();
    else feedback.textContent = 'Aplique os dois cenários para coletar as medidas.';
  });

  function compare() {
    const prediction = container.querySelector('input[name="prediction"]:checked').value;
    feedback.textContent = (prediction === 'supported' ? 'Sua previsão bate com a observação. ' : 'Compare a previsão com as medidas obtidas. ') + guide.explanation;
  }

  for (const btn of trials) btn.addEventListener('click', () => {
    const i = Number(btn.dataset.trial);
    outcomes.set(i, runTrial(guide.mode, guide.cases[i].values));
    btn.setAttribute('aria-pressed', 'true');
    data.hidden = false;
    data.innerHTML = `<table><caption>Medidas nos cenários</caption><thead><tr><th scope="col">Observação</th><th scope="col">A</th><th scope="col">B</th></tr></thead>
      <tbody>${guide.measures.map(index => `<tr><th scope="row">${outcomes.get(i)[index][0]}</th><td>${outcomes.get(0)?.[index][1] ?? '—'}</td><td>${outcomes.get(1)?.[index][1] ?? '—'}</td></tr>`).join('')}</tbody></table>`;
    if (outcomes.size === 2) compare();
    else feedback.textContent = 'Compare com o outro cenário.';
  });
}
