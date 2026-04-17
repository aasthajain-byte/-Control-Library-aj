import upperFirst from 'lodash.upperfirst';

const AVATAR_COLORS = [
	{ bg: 'bg-[#6a12cd]', text: 'text-white' },
	{ bg: 'bg-[rgba(106,18,205,0.1)]', text: 'text-[#6a12cd]' },
	{ bg: 'bg-amber-100', text: 'text-amber-600' },
	{ bg: 'bg-slate-100', text: 'text-slate-600' },
	{ bg: 'bg-cyan-100', text: 'text-cyan-600' },
	{ bg: 'bg-orange-100', text: 'text-orange-600' },
];

const getInitials = (name = '') => {
	const words = name.trim().split(/\s+/);
	if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
	return words
		.map((w) => w[0])
		.join('')
		.toUpperCase()
		.slice(0, 4);
};

const getAvatarColor = (index) => AVATAR_COLORS[index % AVATAR_COLORS.length];

const StatBox = ({ value, label }) => (
	<div className="flex-1 flex flex-col items-center justify-center py-3 bg-white rounded-xl border border-gray-100 min-w-0 transition-transform duration-150 hover:scale-[1.03] hover:shadow-sm">
		<span className="text-base font-semibold text-[#26064A]">{value ?? 0}</span>
		<span className="text-xs text-gray-400 mt-0.5">{label}</span>
	</div>
);

const BusinessProcessCard = ({ process, onClick, index = 0 }) => {
	const { bg, text } = getAvatarColor(index);
	const initials = getInitials(process.name);
	const fiscalYear =
		process.financial_year || process.fiscal_year || process.year || '';

	const handlePerformAudit = (e) => {
		e.stopPropagation();
		onClick?.();
	};

	return (
		<div
			className="group bg-white rounded-2xl border hover:shadow-md transition-all duration-200 cursor-pointer p-4 flex flex-col gap-6"
			style={{ borderColor: 'rgba(38, 6, 74, 0.1)' }}
			style={{
				transition: 'box-shadow 0.2s, border-color 0.2s, transform 0.15s',
			}}
			onClick={onClick}
			onMouseEnter={(e) =>
				(e.currentTarget.style.transform = 'translateY(-2px)')
			}
			onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
		>
			{/* Header row */}
			<div className="flex items-center justify-between gap-3">
				<div className="flex items-center gap-3 min-w-0">
					{/* Avatar */}
					<div
						className={`flex-shrink-0 flex items-center justify-center rounded-xl w-11 h-11 font-bold text-sm tracking-wide ${bg} ${text}`}
					>
						{initials}
					</div>

					{/* Title + subtitle */}
					<div className="min-w-0">
						<p className="font-semibold text-[#26064A] text-sm leading-tight truncate">
							{upperFirst(process.name)}
						</p>
						{fiscalYear && (
							<p className="text-xs text-gray-400 mt-0.5">
								{fiscalYear}
							</p>
						)}
					</div>
				</div>

				{/* Bulk Audit */}
				<button
					className="flex-shrink-0 font-medium whitespace-nowrap px-3 py-1.5 rounded-lg transition-colors duration-150"
					style={{
						color: '#6a12cd',
						fontSize: '14px',
						lineHeight: '20px',
					}}
					onClick={handlePerformAudit}
					onMouseEnter={(e) =>
						(e.currentTarget.style.backgroundColor =
							'rgba(106,18,205,0.04)')
					}
					onMouseLeave={(e) =>
						(e.currentTarget.style.backgroundColor = 'transparent')
					}
				>
					Bulk Audit
				</button>
			</div>

			{/* Stats row */}
			<div className="flex gap-2">
				<StatBox value={process.racm_count} label="RACM" />
				<StatBox value={process.risk_count} label="Risks" />
				<StatBox value={process.control_count} label="Controls" />
				<StatBox value={process.workflow_count} label="Workflows" />
			</div>
		</div>
	);
};

export default BusinessProcessCard;
