import React from 'react';
import upperFirst from 'lodash.upperfirst';
import { useNavigate, useParams } from 'react-router-dom';
import GradientSpinner from '@/components/elements/loading/GradientSpinner';

const getInitials = (name = '') => {
	return name
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((w) => w[0].toUpperCase())
		.join('');
};

const WorkflowCard = ({
	workflow,
	statusMap,
	isHighlighted = false,
	isHighlightVisible = false,
	highlightedRef = null,
}) => {
	const { businessProcessId } = useParams();
	const navigate = useNavigate();

	const processingInfo = statusMap?.[workflow.external_id];
	const rawStatus = (processingInfo?.status || workflow.status || '').toString();
	const normalizedStatus = rawStatus.replace(/-$/, '').toUpperCase();

	const isActive = normalizedStatus === 'ACTIVE';
	const isInactive = normalizedStatus === 'INACTIVE';
	const isFailed = normalizedStatus.includes('FAILED');
	const isProcessing =
		normalizedStatus === 'IN_PROGRESS' ||
		normalizedStatus.includes('PROCESSING') ||
		normalizedStatus === 'CODE_PROCESSING';

	const showLoader = !(
		isActive ||
		isInactive ||
		normalizedStatus.includes('PROCESSED')
	);

	const clickable = !isProcessing && !isFailed;

	const workflowType = workflow?.data?.type?.toUpperCase();
	const isSqlWorkflow = workflowType === 'SQL_WORKFLOW';

	const handleCardClick = (externalId) => {
		if (!clickable) return;
		navigate(
			`/app/business-process/${businessProcessId}/workflows/${externalId}`,
		);
	};

	const statusLabel = normalizedStatus
		.split(/[_ ]+/)
		.map((s) => upperFirst(s.toLowerCase()))
		.join(' ');

	const initials = getInitials(workflow.name);

	return (
		<div
			ref={highlightedRef}
			className={`rounded-2xl border bg-white px-6 py-5 flex flex-col gap-4 transition-all h-full ${
				clickable
					? 'cursor-pointer hover:shadow-sm'
					: 'cursor-not-allowed opacity-80'
			} ${
				isHighlightVisible
					? 'border-[#6a12cd]'
					: 'border-[rgba(106,18,205,0.12)] hover:border-[rgba(106,18,205,0.25)]'
			}`}
			onClick={() => handleCardClick(workflow.external_id)}
		>
			{/* Top row: icon + name + action */}
			<div className="flex items-center gap-4">
				{/* Initials badge */}
				<div
					className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold"
					style={{
						backgroundColor: 'rgba(106,18,205,0.04)',
						color: 'rgba(38,6,74,0.8)',
					}}
				>
					{initials}
				</div>

				{/* Name + badges */}
				<div className="flex-1 min-w-0">
					<div className="flex items-center gap-2 flex-wrap">
						<p
							className="font-semibold truncate"
							style={{
								fontSize: '14px',
								lineHeight: '20px',
								color: 'rgba(38,6,74,0.8)',
							}}
							title={upperFirst(workflow.name)}
						>
							{upperFirst(workflow.name)}
						</p>
						{isSqlWorkflow && (
							<span className="flex items-center gap-1.5 px-2.5 py-0.5 bg-green-50 text-green-700 text-xs font-semibold rounded-full shrink-0">
								<span className="size-1.5 bg-green-600 rounded-full animate-pulse" />
								Live
							</span>
						)}
						{isFailed ? (
							<div className="flex items-center gap-1.5 text-red-500 text-xs font-medium shrink-0">
								<span className="material-symbols-outlined text-base">
									error
								</span>
								{statusLabel}
							</div>
						) : showLoader ? (
							<div className="flex items-center gap-1.5 shrink-0">
								<GradientSpinner size={14} />
								<span className="text-[#26064A80] text-xs font-medium">
									Processing...
								</span>
							</div>
						) : (
							<div
								className="px-2.5 py-0.5 rounded-full text-xs font-medium shrink-0"
								style={{
									backgroundColor: 'rgba(106,18,205,0.06)',
									color: '#6a12cd',
								}}
							>
								{statusLabel}
							</div>
						)}
					</div>
				</div>
			</div>

			{/* Description — full width below icon row */}
			{workflow.description && (
				<p
					className="w-full overflow-hidden line-clamp-2"
					style={{
						color: 'rgba(38,6,74,0.4)',
						fontSize: '12px',
						lineHeight: '16px',
					}}
					title={upperFirst(workflow.description)}
				>
					{upperFirst(workflow.description)}
				</p>
			)}

			{/* Tags row */}
			{workflow.tags?.length > 0 && (
				<div className="flex items-center gap-2 flex-wrap mt-auto">
					{workflow.tags.map((tag, index) => (
						<span
							key={index}
							className="px-2.5 py-0.5 rounded-full text-xs font-medium"
							style={{
								backgroundColor: 'rgba(106,18,205,0.04)',
								color: '#6a12cd',
							}}
						>
							{upperFirst(tag)}
						</span>
					))}
				</div>
			)}
		</div>
	);
};

export default WorkflowCard;
