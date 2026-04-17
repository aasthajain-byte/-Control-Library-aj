import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import EmptyState from '@/components/elements/EmptyState';
import { getBusinessProcesses } from './service/workflow.service';
import BusinessProcessPageSkeleton from './BusinessProcessPageSkeleton';
import BusinessProcessCard from './BusinessProcessCard';
import { logError } from '@/lib/logger';
import useInfiniteScroll from '@/hooks/useInfiniteScroll';

const EmptyStateWrapper = ({ config }) => (
	<div className="flex justify-center">
		<EmptyState className="h-full" config={config} />
	</div>
);

const BusinessProcessPage = () => {
	const [searchParams] = useSearchParams();
	const search = searchParams.get('search') || '';
	const [debouncedSearch, setDebouncedSearch] = useState(search);
	const navigate = useNavigate();

	// Debounce the search
	useEffect(() => {
		const timer = setTimeout(() => setDebouncedSearch(search), 300);
		return () => clearTimeout(timer);
	}, [search]);

	const {
		data: businessProcesses,
		isLoading,
		error,
		Sentinel,
		isFetchingNextPage,
	} = useInfiniteScroll({
		queryKey: ['get-business-processes', debouncedSearch],
		queryFn: (params) =>
			getBusinessProcesses({
				limit: 20,
				search: debouncedSearch || undefined,
				...params,
			}),
		paginationType: 'cursor',
		options: { limit: 20, staleTime: 1000 * 60 },
	});

	// Handle business processes query errors
	useEffect(() => {
		if (error) {
			logError(error, {
				feature: 'businessProcess',
				action: 'fetchBusinessProcesses',
				extra: {
					errorMessage: error.message,
					status: error.response?.status,
				},
			});
		}
	}, [error]);

	const handleCardClick = (externalId) =>
		navigate(`/app/business-process/${externalId}`);

	const emptyStateConfig = {
		image: 'https://d2vkmtgu2mxkyq.cloudfront.net/empty-state.svg',
		actionText:
			'Create your first business process by clicking the button above,',
		reactionText: 'your processes will appear here...',
		ctaText: 'Create New Process',
		ctaDisabled: true,
		ctaClickHandler: () => {},
		comingSoonText: 'Custom process creation coming soon...',
	};

	const totalProcesses = businessProcesses?.length ?? 0;
	const avgCoverage =
		totalProcesses > 0
			? Math.round(
					businessProcesses.reduce(
						(sum, p) => sum + (p.control_count ?? 0),
						0,
					) / totalProcesses,
				)
			: 0;
	const belowThreshold =
		businessProcesses?.filter((p) => (p.control_count ?? 0) < 60).length ?? 0;

	return (
		<div
			className="h-full w-full flex flex-col pb-6 pt-6"
			style={{ paddingLeft: '200px', paddingRight: '200px' }}
		>
			{/* AI Coverage Banner */}
			{!isLoading && totalProcesses > 0 && (
				<div
					className="banner-animated-gradient flex items-center justify-between border border-[rgba(38,6,74,0.1)] rounded-2xl px-5 py-4 mb-6"
					style={{
						background:
							'linear-gradient(to left, #ffffff, rgba(106,18,205,0.04))',
					}}
				>
					<div className="flex items-center gap-4">
						<div
							className="flex items-center justify-center w-11 h-11 rounded-xl flex-shrink-0"
							style={{ backgroundColor: '#6a12cd' }}
						>
							<svg
								width="22"
								height="22"
								viewBox="0 0 24 24"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M12 2L13.5 8.5L20 10L13.5 11.5L12 18L10.5 11.5L4 10L10.5 8.5L12 2Z"
									fill="white"
								/>
								<path
									d="M19 14L19.75 17.25L23 18L19.75 18.75L19 22L18.25 18.75L15 18L18.25 17.25L19 14Z"
									fill="white"
									opacity="0.7"
								/>
								<path
									d="M5 2L5.5 4.5L8 5L5.5 5.5L5 8L4.5 5.5L2 5L4.5 4.5L5 2Z"
									fill="white"
									opacity="0.7"
								/>
							</svg>
						</div>
						<div>
							<p className="text-sm font-semibold text-[#26064A]">
								AI Coverage Analysis
							</p>
							<p className="text-xs text-gray-500 mt-0.5">
								{belowThreshold} process
								{belowThreshold !== 1 ? 'es' : ''} are below 60%
								control coverage.{' '}
								<span
									className="font-medium cursor-pointer hover:underline"
									style={{ color: '#6a12cd' }}
								>
									View recommendations
								</span>
							</p>
						</div>
					</div>
					<div className="flex items-center gap-8">
						<div className="text-right">
							<p className="text-lg font-bold text-[#26064A]">
								{totalProcesses}
							</p>
							<p className="text-[10px] font-medium text-gray-400 uppercase tracking-wide">
								Processes
							</p>
						</div>
						<div className="text-right">
							<p
								className="text-lg font-bold"
								style={{ color: '#6a12cd' }}
							>
								{avgCoverage}%
							</p>
							<p className="text-[10px] font-medium text-gray-400 uppercase tracking-wide">
								Avg Coverage
							</p>
						</div>
					</div>
				</div>
			)}

			<section className="max-w-full flex-1">
				<div className="overflow-y-auto max-h-[calc(100vh-7rem)]">
					{isLoading ? (
						<BusinessProcessPageSkeleton />
					) : businessProcesses.length === 0 ? (
						<EmptyStateWrapper config={emptyStateConfig} />
					) : (
						<div className="grid grid-cols-2 gap-6">
							{businessProcesses.map((process, index) => (
								<BusinessProcessCard
									key={process.external_id}
									process={process}
									index={index}
									onClick={() =>
										handleCardClick(process.external_id)
									}
								/>
							))}
							<Sentinel />
						</div>
					)}
					{isFetchingNextPage && (
						<div className="flex justify-center py-4">
							<div className="h-6 w-6 border-2 border-primary40 border-t-transparent rounded-full animate-spin" />
						</div>
					)}
				</div>
			</section>
		</div>
	);
};

export default BusinessProcessPage;
