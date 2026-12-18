/** A realistic journal: about 40 brews over three months, five recipes, two priced beans. */
export function sampleJournal(now = new Date()) {
  const beans = [
    { id: 'bj', name: 'Jazan Khawlani', roaster: 'Test', origin: 'Saudi Arabia', process: 'Natural', roastLevel: 'light', notes: '', createdAt: '2026-09-01', priceSar: 95, weightG: 250 },
    { id: 'be', name: 'Ethiopia Hambela', roaster: 'Test', origin: 'Ethiopia', process: 'Washed', roastLevel: 'light', notes: '', createdAt: '2026-09-01', priceSar: 62, weightG: 250 },
  ];
  const recipes = ['hoffmann-ultimate', 'kasuya-46', 'hoffmann-1cup', 'qava-115', 'hario-official', 'rao'];
  const names = ['The Ultimate V60', '4:6 Method', 'A Better 1-Cup V60', 'Qava 1:15', 'Hario', 'Rao'];
  const brews = Array.from({ length: 40 }, (_, i) => {
    const day = Math.floor(i * 2.2);
    const d = new Date(+now - day * 86400000);
    d.setHours(7, 15, 0, 0);
    const r = [0, 0, 1, 0, 2, 1, 3, 0, 4, 1, 5][i % 11];
    return {
      id: 'b' + i, date: d.toISOString(), recipeId: recipes[r], recipeName: names[r], beanId: i % 3 ? 'bj' : 'be',
      dose: 20, water: 334, ratio: 16.7, grind: 2, grindNote: '', tempC: 96, roast: 'light', waterName: '', tags: [], notes: '',
      rating: i % 5 === 4 ? undefined : 3 + ((i * 7) % 5 > 2 ? 1 : 0) + (i < 10 ? 1 : 0) - (i % 9 === 0 ? 2 : 0), totalTime: 200 + (i % 4) * 5,
    };
  });
  return { beans, brews };
}
