/* Date-only calendar calculations use UTC; booking times use Tampico's UTC−06:00. */
(() => {
    const parse = value => new Date(value + 'T12:00:00Z');
    const iso = value => value.toISOString().slice(0, 10);
    const addDays = (value, days) => { const date = parse(value); date.setUTCDate(date.getUTCDate() + days); return iso(date); };
    const weekStart = value => addDays(value, -(parse(value).getUTCDay() + 6) % 7);
    const monthStart = value => value.slice(0, 7) + '-01';
    const shiftMonth = (value, amount) => { const date = parse(monthStart(value)); date.setUTCMonth(date.getUTCMonth() + amount); return iso(date); };
    const monthEnd = value => addDays(shiftMonth(value, 1), -1);
    const label = (value, options) => new Intl.DateTimeFormat('en-US', {...options, timeZone:'UTC'}).format(parse(value));
    const offeredHours = (tutor, date, minimum, maximum, now = Date.now()) => {
        if (date < minimum || date > maximum) return [];
        const day = label(date, {weekday:'long'});
        return [...new Set(tutor.availability?.[day] || [])].map(time => {
            const match = /^(\d{1,2}):00 (AM|PM)$/.exec(time);
            if (!match || +match[1] < 1 || +match[1] > 12) return null;
            const hour = +match[1] % 12 + (match[2] === 'PM' ? 12 : 0);
            const start = new Date(date + 'T' + String(hour).padStart(2,'0') + ':00:00-06:00').getTime();
            return start > now ? {time, start} : null;
        }).filter(Boolean).sort((a,b) => a.start-b.start);
    };
    const groupState = (tutor,group) => {
        const capacity=Math.min(group.capacity,Math.max(1,Math.min(20,Number(tutor.maxStudents)||1)));
        const remaining=Math.max(0,capacity-group.count);
        return {remaining,capacity,joinable:remaining>0 && tutor.subjects.includes(group.subject) && tutor.formats.includes(group.format)};
    };
    window.ATSCalendar = {groupState,addDays, weekStart, monthStart, shiftMonth, monthEnd, label, offeredHours};
})();
