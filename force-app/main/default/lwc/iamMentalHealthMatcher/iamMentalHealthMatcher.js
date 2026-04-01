import { LightningElement, track } from 'lwc';

// Calendar days shown across the slot grid (relative to "today" Mar 12, 2026)
const CALENDAR_DATES = [
    { dow: 'Today', date: 'Mar 12' },
    { dow: 'Fri',   date: 'Mar 13' },
    { dow: 'Mon',   date: 'Mar 16' },
    { dow: 'Tue',   date: 'Mar 17' }
];

// Raw provider slot data keyed by [providerId][dateIndex]
const SLOT_DATA = {
    p1: {
        0: [{ id: 'p1-0-0', time: '10:00 AM', type: 'Telehealth', fullDateTime: 'Thu, Mar 12 · 10:00 AM PST', location: 'Video (Zoom Health)' },
            { id: 'p1-0-1', time: '2:00 PM',  type: 'Telehealth', fullDateTime: 'Thu, Mar 12 · 2:00 PM PST',  location: 'Video (Zoom Health)' },
            { id: 'p1-0-2', time: '4:30 PM',  type: 'Telehealth', fullDateTime: 'Thu, Mar 12 · 4:30 PM PST',  location: 'Video (Zoom Health)' }],
        1: [{ id: 'p1-1-0', time: '9:00 AM',  type: 'In-Person',  fullDateTime: 'Fri, Mar 13 · 9:00 AM PST',  location: '415 Mental Health Center, San Francisco, CA' },
            { id: 'p1-1-1', time: '11:00 AM', type: 'Telehealth', fullDateTime: 'Fri, Mar 13 · 11:00 AM PST', location: 'Video (Zoom Health)' }],
        2: [{ id: 'p1-2-0', time: '1:00 PM',  type: 'Telehealth', fullDateTime: 'Mon, Mar 16 · 1:00 PM PST',  location: 'Video (Zoom Health)' }],
        3: [{ id: 'p1-3-0', time: '10:00 AM', type: 'Telehealth', fullDateTime: 'Tue, Mar 17 · 10:00 AM PST', location: 'Video (Zoom Health)' }]
    },
    p2: {
        0: [],
        1: [],
        2: [{ id: 'p2-2-0', time: '11:00 AM', type: 'Telehealth', fullDateTime: 'Mon, Mar 16 · 11:00 AM CST', location: 'Video (Doxy.me)' },
            { id: 'p2-2-1', time: '3:00 PM',  type: 'Telehealth', fullDateTime: 'Mon, Mar 16 · 3:00 PM CST',  location: 'Video (Doxy.me)' }],
        3: [{ id: 'p2-3-0', time: '9:00 AM',  type: 'Telehealth', fullDateTime: 'Tue, Mar 17 · 9:00 AM CST',  location: 'Video (Doxy.me)' },
            { id: 'p2-3-1', time: '2:00 PM',  type: 'Telehealth', fullDateTime: 'Tue, Mar 17 · 2:00 PM CST',  location: 'Video (Doxy.me)' }]
    },
    p3: {
        0: [],
        1: [],
        2: [],
        3: [{ id: 'p3-3-0', time: '10:00 AM', type: 'Telehealth', fullDateTime: 'Tue, Mar 17 · 10:00 AM EST', location: 'Video (Teams Health)' },
            { id: 'p3-3-1', time: '2:00 PM',  type: 'In-Person',  fullDateTime: 'Tue, Mar 17 · 2:00 PM EST',  location: '220 Grand Blvd, New York, NY' }]
    },
    p4: {
        0: [],
        1: [],
        2: [{ id: 'p4-2-0', time: '9:00 AM',  type: 'Telehealth', fullDateTime: 'Mon, Mar 16 · 9:00 AM CST',  location: 'Video (Epic MyChart)' }],
        3: [{ id: 'p4-3-0', time: '1:00 PM',  type: 'In-Person',  fullDateTime: 'Tue, Mar 17 · 1:00 PM CST',  location: '88 Medical Plaza, Chicago, IL' },
            { id: 'p4-3-1', time: '3:30 PM',  type: 'Telehealth', fullDateTime: 'Tue, Mar 17 · 3:30 PM CST',  location: 'Video (Epic MyChart)' }]
    }
};

const PROVIDERS = [
    {
        id: 'p1',
        name: 'Dr. Sarah Chen, PsyD',
        initials: 'SC',
        specialty: 'Anxiety &amp; Mood Disorders',
        specialtyRaw: 'Anxiety & Mood Disorders',
        credentials: 'Licensed Clinical Psychologist · 14 yrs',
        score: 98,
        timezone: 'PST (Pacific)',
        tzValue: 'PST',
        language: 'English, Mandarin',
        avatarColor: '#5c6fb1',
        nextAvailable: 'Today',
        modalityBadge: 'Telehealth + In-Person',
        visitTypes: ['telehealth', 'in-person'],
        matchFactors: [
            { text: 'Specialty: Anxiety & Depression (CBT)', dotClass: 'mf-dot mf-dot--yes' },
            { text: 'Insurance: BlueCross PPO in-network',   dotClass: 'mf-dot mf-dot--yes' },
            { text: 'Available: Today',                      dotClass: 'mf-dot mf-dot--yes' },
            { text: 'Time Zone: PST matches patient',        dotClass: 'mf-dot mf-dot--yes' }
        ]
    },
    {
        id: 'p2',
        name: 'Dr. Marcus Williams, LCSW',
        initials: 'MW',
        specialty: 'Behavioral Health &amp; Trauma',
        specialtyRaw: 'Behavioral Health & Trauma',
        credentials: 'Licensed Clinical Social Worker · 9 yrs',
        score: 94,
        timezone: 'CST (Central)',
        tzValue: 'CST',
        language: 'English, Spanish',
        avatarColor: '#3a7d44',
        nextAvailable: 'Mon, Mar 16',
        modalityBadge: 'Telehealth Only',
        visitTypes: ['telehealth'],
        matchFactors: [
            { text: 'Specialty: Depression & Anxiety (DBT)', dotClass: 'mf-dot mf-dot--yes' },
            { text: 'Insurance: BlueCross PPO in-network',   dotClass: 'mf-dot mf-dot--yes' },
            { text: 'Available: 4 days',                     dotClass: 'mf-dot mf-dot--yes' },
            { text: 'Time Zone: CST · 2 hr offset',          dotClass: 'mf-dot mf-dot--partial' }
        ]
    },
    {
        id: 'p3',
        name: 'Dr. Priya Mehta, PhD',
        initials: 'PM',
        specialty: 'Trauma-Focused CBT',
        specialtyRaw: 'Trauma-Focused CBT',
        credentials: 'Clinical Psychologist · 11 yrs',
        score: 87,
        timezone: 'EST (Eastern)',
        tzValue: 'EST',
        language: 'English, Hindi',
        avatarColor: '#b35900',
        nextAvailable: 'Tue, Mar 17',
        modalityBadge: 'Telehealth + In-Person',
        visitTypes: ['telehealth', 'in-person'],
        matchFactors: [
            { text: 'Specialty: CBT, Mindfulness-Based',  dotClass: 'mf-dot mf-dot--yes' },
            { text: 'Insurance: BlueCross PPO in-network', dotClass: 'mf-dot mf-dot--yes' },
            { text: 'Available: 5 days',                   dotClass: 'mf-dot mf-dot--partial' },
            { text: 'Time Zone: EST · 3 hr offset',        dotClass: 'mf-dot mf-dot--partial' }
        ]
    },
    {
        id: 'p4',
        name: 'Dr. James Okafor, MD',
        initials: 'JO',
        specialty: 'Psychiatry &amp; Psychopharmacology',
        specialtyRaw: 'Psychiatry & Psychopharmacology',
        credentials: 'Board-Certified Psychiatrist · 18 yrs',
        score: 82,
        timezone: 'CST (Central)',
        tzValue: 'CST',
        language: 'English',
        avatarColor: '#6b3fa0',
        nextAvailable: 'Mon, Mar 16',
        modalityBadge: 'Telehealth + In-Person',
        visitTypes: ['telehealth', 'in-person'],
        matchFactors: [
            { text: 'Specialty: Psychiatry, Medication Mgmt', dotClass: 'mf-dot mf-dot--yes' },
            { text: 'Insurance: BlueCross PPO in-network',     dotClass: 'mf-dot mf-dot--yes' },
            { text: 'Available: 4 days',                       dotClass: 'mf-dot mf-dot--partial' },
            { text: 'Time Zone: CST · 2 hr offset',            dotClass: 'mf-dot mf-dot--partial' }
        ]
    }
];

export default class IamMentalHealthMatcher extends LightningElement {
    @track step = 'filter';
    @track minScore = 80;
    @track sortBy = 'score';
    @track selectedProviderId = null;
    @track selectedSlotId = null;
    @track confirmationNumber = '';

    @track specialtyOptions = [
        { value: 'anxiety',    label: 'Anxiety & Mood Disorders', count: 2, checked: true },
        { value: 'behavioral', label: 'Behavioral Health',         count: 1, checked: true },
        { value: 'trauma',     label: 'Trauma-Focused CBT',        count: 1, checked: true },
        { value: 'psychiatry', label: 'Psychiatry',                count: 1, checked: true }
    ];

    @track timezoneOptions = [
        { value: 'PST', label: 'PST \u2014 Pacific',  checked: true },
        { value: 'MST', label: 'MST \u2014 Mountain', checked: true },
        { value: 'CST', label: 'CST \u2014 Central',  checked: true },
        { value: 'EST', label: 'EST \u2014 Eastern',  checked: true }
    ];

    @track availabilityOptions = [
        { value: 'any',   label: 'Any availability', checked: true },
        { value: '3days', label: 'Within 3 days',    checked: false },
        { value: '1week', label: 'Within 1 week',    checked: false }
    ];

    @track visitTypeOptions = [
        { value: 'telehealth', label: 'Telehealth', checked: true },
        { value: 'in-person',  label: 'In-Person',  checked: true }
    ];

    get isFilterStep()    { return this.step === 'filter'; }
    get isBookingStep()   { return this.step === 'booking'; }
    get isConfirmedStep() { return this.step === 'confirmed'; }
    get noResults()       { return this.filteredProviders.length === 0; }

    get filteredProviders() {
        const activeTzs = this.timezoneOptions.filter(t => t.checked).map(t => t.value);
        const activeVt  = this.visitTypeOptions.filter(v => v.checked).map(v => v.value);

        let results = PROVIDERS.filter(p => {
            if (p.score < this.minScore) return false;
            if (!activeTzs.includes(p.tzValue)) return false;
            if (!p.visitTypes.some(vt => activeVt.includes(vt))) return false;
            return true;
        });

        if (this.sortBy === 'score') {
            results = [...results].sort((a, b) => b.score - a.score);
        } else if (this.sortBy === 'name') {
            results = [...results].sort((a, b) => a.name.localeCompare(b.name));
        }

        return results.map(p => ({
            ...p,
            cardClass: this.selectedProviderId === p.id ? 'pcard pcard--selected' : 'pcard',
            avatarStyle: `background-color: ${p.avatarColor}`,
            matchPillStyle: `--match-color: ${this.scoreColor(p.score)}`,
            calendarDays: CALENDAR_DATES.map((cd, idx) => {
                const rawSlots = (SLOT_DATA[p.id] || {})[idx] || [];
                return {
                    ...cd,
                    empty: rawSlots.length === 0,
                    slots: rawSlots.map(s => ({
                        ...s,
                        btnClass: (this.selectedProviderId === p.id && this.selectedSlotId === s.id)
                            ? 'cal-slot-btn cal-slot-btn--selected'
                            : 'cal-slot-btn'
                    }))
                };
            })
        }));
    }

    get selectedProvider() {
        return PROVIDERS.find(p => p.id === this.selectedProviderId) || {};
    }

    get selectedSlot() {
        const slotMap = SLOT_DATA[this.selectedProviderId] || {};
        for (const daySlots of Object.values(slotMap)) {
            const found = daySlots.find(s => s.id === this.selectedSlotId);
            if (found) return found;
        }
        return {};
    }

    scoreColor(score) {
        if (score >= 90) return '#2e844a';
        if (score >= 80) return '#0176d3';
        return '#dd7a01';
    }

    handleScoreChange(evt)  { this.minScore = parseInt(evt.target.value, 10); }
    handleSortChange(evt)   { this.sortBy = evt.target.value; }

    handleSpecialtyChange(evt) {
        const val = evt.target.value;
        this.specialtyOptions = this.specialtyOptions.map(o =>
            o.value === val ? { ...o, checked: evt.target.checked } : o
        );
    }

    handleTimezoneChange(evt) {
        const val = evt.target.value;
        this.timezoneOptions = this.timezoneOptions.map(t =>
            t.value === val ? { ...t, checked: evt.target.checked } : t
        );
    }

    handleAvailabilityChange(evt) {
        const val = evt.target.value;
        this.availabilityOptions = this.availabilityOptions.map(av =>
            ({ ...av, checked: av.value === val })
        );
    }

    handleVisitTypeChange(evt) {
        const val = evt.target.value;
        this.visitTypeOptions = this.visitTypeOptions.map(vt =>
            vt.value === val ? { ...vt, checked: evt.target.checked } : vt
        );
    }

    handleSlotSelect(evt) {
        this.selectedProviderId = evt.currentTarget.dataset.providerId;
        this.selectedSlotId     = evt.currentTarget.dataset.slotId;
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => { this.step = 'booking'; }, 250);
    }

    handleBackToResults()  { this.step = 'filter'; }

    handleConfirmBooking() {
        this.confirmationNumber = 'APT-' + (Math.floor(Math.random() * 900000) + 100000);
        this.step = 'confirmed';
    }

    handleNewSearch() {
        this.step = 'filter';
        this.selectedProviderId = null;
        this.selectedSlotId     = null;
        this.confirmationNumber = '';
    }

    handleViewReferral() { /* demo no-op */ }

    handleResetFilters() {
        this.minScore = 80;
        this.specialtyOptions    = this.specialtyOptions.map(o  => ({ ...o,  checked: true }));
        this.timezoneOptions     = this.timezoneOptions.map(t   => ({ ...t,  checked: true }));
        this.visitTypeOptions    = this.visitTypeOptions.map(vt => ({ ...vt, checked: true }));
        this.availabilityOptions = this.availabilityOptions.map((av, i) => ({ ...av, checked: i === 0 }));
    }
}