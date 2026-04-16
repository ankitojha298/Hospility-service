const dates = [
    "2024-02-20T00:00:00.000Z",
    1708405200000,
    "1708405200000",
    "1747699200000",
    1747699200000,
    "2025-05-20T00:00:00.000Z",
    "2025-05-20",
    2025
];

dates.forEach(d => {
    try {
        const parsed1 = new Date(d);
        const parsed2 = !isNaN(d) && d.toString().length > 10 ? new Date(parseInt(d)) : new Date(d);
        console.log(`Input: ${d} | typeof ${typeof d}`);
        console.log(`  new Date(d):`, parsed1.getFullYear());
        console.log(`  !isNaN... :`, parsed2.getFullYear());
    } catch (e) {
        console.log(e);
    }
});
