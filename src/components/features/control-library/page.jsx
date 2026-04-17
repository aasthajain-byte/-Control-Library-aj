import { useState, useMemo, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
	Search,
	Plus,
	Edit2,
	ArrowUpDown,
	ChevronDown,
	Check,
	X,
	AlertCircle,
	ArrowLeft,
	Link as LinkIcon,
	AlertTriangle,
	Sparkles,
	ExternalLink,
	Trash2,
	ChevronRight,
	ShieldCheck,
	ListFilter,
	Zap,
	LayoutGrid,
	Star,
} from 'lucide-react';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { cn } from '@/lib/utils';

// ─── Types / Constants ────────────────────────────────────────────────────────

const BUSINESS_PROCESSES = [
	'P2P',
	'O2C',
	'R2R',
	'ITGC',
	'Payroll',
	'HR Operations',
	'Treasury',
	'Compliance',
];

const FUNCTIONS = [
	'Finance',
	'IT',
	'HR',
	'Legal',
	'Operations',
	'Sales',
	'Procurement',
];

const WORKFLOW_TEMPLATES = {
	Approval: [
		{
			title: 'Check approval exists',
			description:
				'Verify that a valid approval record exists for the transaction.',
			reason: 'Ensures the approval safeguard is operational.',
		},
		{
			title: 'Validate approver role',
			description: 'Confirm the approver has the appropriate authority level.',
			reason: 'Prevents unauthorized or out-of-scope approvals.',
		},
		{
			title: 'Verify approval timing',
			description: 'Check that approval occurred before execution.',
			reason: 'Detects retroactive approvals that bypass intent.',
		},
	],
	'Access Review': [
		{
			title: 'Extract user access list',
			description:
				'Automatically pull current user permissions from the system.',
			reason: 'Automates the data collection for the review.',
		},
		{
			title: 'Validate access review performed',
			description:
				'Check for audit logs confirming a manager review happened.',
			reason: 'Evidence that the control activity was completed.',
		},
		{
			title: 'Identify inactive users',
			description: 'Scan for accounts that should have been disabled.',
			reason: 'Directly identifies risk of residual access.',
		},
	],
	Reconciliation: [
		{
			title: 'Extract source data',
			description: 'Connect to primary and secondary data sources.',
			reason: 'Required first step for matching datasets.',
		},
		{
			title: 'Match datasets',
			description: 'Perform automated comparison of balances or records.',
			reason: 'Executes the core reconciliation logic.',
		},
		{
			title: 'Flag mismatches',
			description: 'Generate exceptions for items that do not match.',
			reason: 'Enables focused investigation of errors.',
		},
	],
	General: [
		{
			title: 'Log compliance check',
			description: 'Create a timestamped record of the control activity.',
			reason: 'Provides basic audit trail for non-complex controls.',
		},
	],
};

function getSuggestedWorkflows(control) {
	const text = (control.name + ' ' + control.description).toLowerCase();
	if (text.includes('approval')) return WORKFLOW_TEMPLATES.Approval;
	if (text.includes('access review') || text.includes('user review'))
		return WORKFLOW_TEMPLATES['Access Review'];
	if (text.includes('reconciliation')) return WORKFLOW_TEMPLATES.Reconciliation;
	return WORKFLOW_TEMPLATES.General;
}

const MOCK_CONTROLS = [
	{
		id: 'CTRL-001',
		name: 'Credit Limit Approval',
		description:
			'Review and approve credit limits for new customer accounts before activation in the financial system.',
		businessProcess: 'Financial',
		function: 'Finance',
		executionType: 'Manual',
		framework: 'Internal Audit',
		createdAt: '2023-01-15T10:00:00Z',
		updatedAt: '2023-10-25T09:00:00Z',
		usageCount: 12,
		workflowStatus: 'Ready',
		status: 'Ready',
		isKeyControl: true,
		lastUsed: '2023-10-25T09:00:00Z',
		racms: ['RACM-FIN-001', 'RACM-FIN-002', 'RACM-FIN-003'],
		linkedRisks: [
			'RSK-020: Unauthorized Credit Extension',
			'RSK-021: Credit Loss Exposure',
		],
		workflows: ['WF-CLA-Review', 'WF-CLA-Approval'],
	},
	{
		id: 'CTRL-002',
		name: 'Vendor Onboarding Review',
		description:
			'All new vendors must be reviewed and approved by procurement before being added to the vendor master.',
		businessProcess: 'P2P',
		function: 'Procurement',
		executionType: 'Manual',
		framework: 'IFC',
		createdAt: '2023-02-10T11:30:00Z',
		updatedAt: '2023-10-20T14:30:00Z',
		usageCount: 5,
		workflowStatus: 'Ready',
		status: 'Ready',
		isKeyControl: true,
		lastUsed: '2023-10-20T14:30:00Z',
		racms: ['RACM-P2P-001', 'RACM-P2P-002'],
		linkedRisks: ['RSK-088: Fictitious Vendor Creation'],
		workflows: ['WF-VOB-Review'],
	},
	{
		id: 'CTRL-003',
		name: 'Automated 3-Way Match',
		description:
			'System automatically matches purchase orders, receiving reports, and vendor invoices for P2P transactions.',
		businessProcess: 'P2P',
		function: 'Procurement',
		executionType: 'Automated',
		framework: 'SOX',
		createdAt: '2023-01-05T08:00:00Z',
		updatedAt: '2023-11-01T10:15:00Z',
		usageCount: 8,
		workflowStatus: 'Ready',
		status: 'Ready',
		isKeyControl: true,
		lastUsed: '2023-11-01T10:15:00Z',
		racms: ['RACM-P2P-001', 'RACM-P2P-002', 'RACM-P2P-003', 'RACM-P2P-004'],
		linkedRisks: [
			'RSK-091: Duplicate Payments',
			'RSK-092: Unauthorized Purchases',
		],
		workflows: ['WF-3WM-AutoMatch'],
	},
	{
		id: 'CTRL-004',
		name: 'Journal Entry Review',
		description:
			'Finance manager reviews and approves all journal entries above the materiality threshold before posting.',
		businessProcess: 'R2R',
		function: 'Finance',
		executionType: 'Manual',
		framework: 'ITGC',
		createdAt: '2023-01-20T09:00:00Z',
		updatedAt: '2023-11-05T08:45:00Z',
		usageCount: 24,
		workflowStatus: 'Ready',
		status: 'Ready',
		isKeyControl: false,
		lastUsed: '2023-11-05T08:45:00Z',
		racms: ['RACM-R2R-001', 'RACM-R2R-002'],
		linkedRisks: ['RSK-010: Fraudulent Journal Entry'],
		workflows: ['WF-JER-Review'],
	},
	{
		id: 'CTRL-005',
		name: 'Access Recertification',
		description:
			'IT performs periodic recertification of all user access rights to ensure least privilege principles are maintained.',
		businessProcess: 'ITGC',
		function: 'IT',
		executionType: 'IT Dependent',
		framework: 'SOX',
		createdAt: '2023-03-01T10:00:00Z',
		updatedAt: '2023-09-30T16:00:00Z',
		usageCount: 3,
		workflowStatus: 'Not Configured',
		status: 'Not Configured',
		isKeyControl: true,
		lastUsed: '2023-09-30T16:00:00Z',
		racms: ['RACM-IT-001'],
		linkedRisks: [
			'RSK-012: Unauthorized Access',
			'RSK-045: Segregation of Duties Violation',
		],
		workflows: [],
	},
	{
		id: 'CTRL-006',
		name: 'Bank Reconciliation',
		description:
			'Monthly bank reconciliations are performed and reviewed by the financial controller.',
		businessProcess: 'Financial',
		function: 'Finance',
		executionType: 'Manual',
		framework: 'Internal Audit',
		createdAt: '2023-01-08T08:00:00Z',
		updatedAt: '2023-11-10T11:00:00Z',
		usageCount: 6,
		workflowStatus: 'Not Configured',
		status: 'Not Configured',
		isKeyControl: false,
		lastUsed: '2023-11-10T11:00:00Z',
		racms: ['RACM-FIN-004', 'RACM-FIN-005'],
		linkedRisks: ['RSK-003: Cash Misstatement'],
		workflows: [],
	},
];

const DOMAIN_COLORS = {
	Financial: '#3b82f6',
	P2P: '#f97316',
	R2R: '#22c55e',
	ITGC: '#8b5cf6',
	IT: '#0ea5e9',
	Payroll: '#6366f1',
	HR: '#ec4899',
};

const EXECUTION_TYPE_STYLES = {
	Manual: { backgroundColor: '#EDF6FF', color: '#005FFF', borderRadius: '8px' },
	Automated: { backgroundColor: '#F9F3FF', color: '#6a12cd', borderRadius: '8px' },
	'IT Dependent': {
		backgroundColor: '#EDF6FF',
		color: '#005FFF',
		borderRadius: '8px',
	},
};

const STATUS_CONFIG = {
	Ready: { backgroundColor: '#ECFEF3', color: '#047A48', borderRadius: '24px' },
	'Not Configured': {
		backgroundColor: '#F1F5F9',
		color: '#334155',
		borderRadius: '24px',
	},
};

const FRAMEWORK_STYLES = {
	'Internal Audit': {
		backgroundColor: '#EDE9FE',
		color: '#6D28D9',
		borderRadius: '8px',
	},
	IFC: { backgroundColor: '#FFE4E6', color: '#BE123C', borderRadius: '8px' },
	SOX: { backgroundColor: '#DBEAFE', color: '#1D4ED8', borderRadius: '8px' },
	ITGC: { backgroundColor: '#FEF3C7', color: '#92400E', borderRadius: '8px' },
};

const MOCK_SUGGESTIONS = [
	{
		controlId: 'CTRL-001',
		match_band: 'Strong',
		match_reason: 'Historically mapped to similar access management risks.',
	},
	{
		controlId: 'CTRL-004',
		match_band: 'Possible',
		match_reason:
			'Shares IT General Controls process with the current risk context.',
	},
	{
		controlId: 'CTRL-003',
		match_band: 'Possible',
		match_reason: 'Frequently used in financial reporting compliance.',
	},
];

// ─── Multi-Select Filter ──────────────────────────────────────────────────────

function MultiSelect({ label, options, selectedValues, onChange }) {
	const [isOpen, setIsOpen] = useState(false);
	const dropdownRef = useRef(null);

	useEffect(() => {
		function handleClickOutside(event) {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
				setIsOpen(false);
			}
		}
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	const toggleOption = (option) => {
		if (selectedValues.includes(option)) {
			onChange(selectedValues.filter((v) => v !== option));
		} else {
			onChange([...selectedValues, option]);
		}
	};

	return (
		<div className="relative" ref={dropdownRef}>
			<button
				onClick={() => setIsOpen(!isOpen)}
				className="flex items-center justify-between min-w-[160px] px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-purple-4 focus:outline-none focus:ring-2 focus:ring-purple-40 focus:border-purple-100 transition-colors"
			>
				<div className="flex flex-col items-start">
					<span className="text-[10px] text-primary40 font-medium">
						{label}
					</span>
					<span className="text-[#26064A] font-medium truncate max-w-[120px]">
						{selectedValues.length === 0
							? 'All'
							: selectedValues.length === 1
								? selectedValues[0]
								: `${selectedValues.length} selected`}
					</span>
				</div>
				<div className="flex items-center ml-2">
					{selectedValues.length > 0 && (
						<div
							onClick={(e) => {
								e.stopPropagation();
								onChange([]);
							}}
							className="p-1 mr-1 text-primary40 hover:text-primary80 rounded-full hover:bg-purple-8"
						>
							<X className="w-3 h-3" />
						</div>
					)}
					<ChevronDown className="w-4 h-4 text-primary40" />
				</div>
			</button>

			{isOpen && (
				<div className="absolute z-10 w-full min-w-[200px] mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-80 overflow-auto">
					<div className="p-2 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
						<button
							onClick={() => onChange([...options])}
							className="text-xs font-medium text-purple-100 hover:text-purple-80 px-2 py-1"
						>
							Select All
						</button>
						<button
							onClick={() => onChange([])}
							className="text-xs font-medium text-primary40 hover:text-primary80 px-2 py-1"
						>
							Clear
						</button>
					</div>
					<ul className="py-1">
						{options.map((option) => {
							const isSelected = selectedValues.includes(option);
							return (
								<li
									key={option}
									onClick={() => toggleOption(option)}
									className="flex items-center px-3 py-2 text-sm cursor-pointer hover:bg-purple-4"
								>
									<div
										className={cn(
											'flex items-center justify-center w-4 h-4 mr-2 border rounded',
											isSelected
												? 'bg-purple-100 border-purple-100'
												: 'border-gray-300',
										)}
									>
										{isSelected && (
											<Check className="w-3 h-3 text-white" />
										)}
									</div>
									<span className="text-primary80 truncate">
										{option}
									</span>
								</li>
							);
						})}
					</ul>
				</div>
			)}
		</div>
	);
}

// ─── Create Control Panel ─────────────────────────────────────────────────────

function CreateControlPanel({ isOpen, onClose, onSave, existingControls }) {
	const [name, setName] = useState('');
	const [description, setDescription] = useState('');
	const [businessProcess, setBusinessProcess] = useState('');
	const [functionArea, setFunctionArea] = useState('');
	const [executionType, setExecutionType] = useState('');
	const [isKeyControl, setIsKeyControl] = useState(false);
	const [framework, setFramework] = useState('');

	useEffect(() => {
		if (isOpen) {
			setName('');
			setDescription('');
			setBusinessProcess('');
			setFunctionArea('');
			setExecutionType('');
			setIsKeyControl(false);
			setFramework('');
		}
	}, [isOpen]);

	const similarControls = useMemo(() => {
		if (name.trim().length < 3) return [];
		const lowerName = name.toLowerCase();
		return existingControls
			.filter((c) => c.name.toLowerCase().includes(lowerName))
			.slice(0, 3);
	}, [name, existingControls]);

	const isValid =
		name.trim() !== '' && description.trim() !== '' && businessProcess !== '';

	const handleSave = () => {
		if (!isValid) return;
		onSave({
			name: name.trim(),
			description: description.trim(),
			businessProcess,
			function: functionArea || null,
			executionType: executionType || undefined,
			isKeyControl,
			framework: framework || null,
			linkedRisks: [],
			workflows: [],
		});
	};

	if (!isOpen) return null;

	return (
		<div
			className={`fixed inset-0 z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
		>
			<div
				className="absolute inset-0 bg-[#26064A]/20 backdrop-blur-sm"
				onClick={onClose}
			/>
			<div
				className={`absolute inset-y-0 right-0 w-[600px] bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
			>
				{/* Header */}
				<div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
					<h2 className="text-lg font-bold text-[#26064A]">
						Create Control
					</h2>
					<button
						onClick={onClose}
						className="text-primary40 hover:text-primary80 rounded-lg p-1 hover:bg-purple-4"
					>
						<X className="w-5 h-5" />
					</button>
				</div>

				<div className="flex-1 overflow-y-auto p-6 space-y-8">
					{/* Section 1 */}
					<div className="space-y-5">
						<p className="text-[10px] font-bold text-primary40 uppercase tracking-widest">
							<span className="bg-purple-8 px-2 py-0.5 rounded text-purple-100">
								Section 1 — Required
							</span>
						</p>

						<div>
							<label className="block text-xs font-bold text-primary80 mb-1.5">
								Control Name
							</label>
							<Input
								value={name}
								onChange={(e) => setName(e.target.value)}
								placeholder="e.g., Vendor Creation Approval"
								className="bg-gray-50 border-gray-200 focus-visible:ring-purple-40 focus-visible:border-purple-100 text-sm"
							/>
							{similarControls.length > 0 && (
								<div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
									<div className="flex items-start gap-2">
										<AlertCircle className="h-3.5 w-3.5 text-amber-600 mt-0.5 shrink-0" />
										<div>
											<p className="text-[10px] font-bold text-amber-800 uppercase">
												Similar controls exist:
											</p>
											<ul className="mt-1 text-[10px] text-amber-700 list-disc list-inside space-y-0.5">
												{similarControls.map((c) => (
													<li
														key={c.id}
														className="truncate"
													>
														{c.name}
													</li>
												))}
											</ul>
										</div>
									</div>
								</div>
							)}
						</div>

						<div>
							<label className="block text-xs font-bold text-primary80 mb-1.5">
								Control Description
							</label>
							<textarea
								value={description}
								onChange={(e) => setDescription(e.target.value)}
								rows={4}
								className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-purple-40 focus:border-purple-100 placeholder:text-gray-400 resize-none outline-none"
								placeholder="Clear explanation of what the control does, what condition it checks, and what risk it mitigates..."
							/>
						</div>

						<div>
							<label className="block text-xs font-bold text-primary80 mb-1.5">
								Business Process
							</label>
							<select
								value={businessProcess}
								onChange={(e) => setBusinessProcess(e.target.value)}
								className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-purple-40 focus:border-purple-100 outline-none text-[#26064A]"
							>
								<option value="">Select a process...</option>
								{BUSINESS_PROCESSES.map((p) => (
									<option key={p} value={p}>
										{p}
									</option>
								))}
							</select>
						</div>
					</div>

					{/* Section 2 */}
					<div className="space-y-5 pt-6 border-t border-gray-100">
						<p className="text-[10px] font-bold text-primary40 uppercase tracking-widest">
							<span className="bg-gray-100 px-2 py-0.5 rounded">
								Section 2 — Optional
							</span>
						</p>
						<div className="grid grid-cols-2 gap-4">
							<div>
								<label className="block text-xs font-bold text-primary80 mb-1.5">
									Function
								</label>
								<select
									value={functionArea}
									onChange={(e) => setFunctionArea(e.target.value)}
									className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-purple-40 focus:border-purple-100 outline-none text-[#26064A]"
								>
									<option value="">Select...</option>
									{['Finance', 'IT', 'HR', 'Operations'].map(
										(d) => (
											<option key={d} value={d}>
												{d}
											</option>
										),
									)}
								</select>
							</div>
							<div>
								<label className="block text-xs font-bold text-primary80 mb-1.5">
									Execution
								</label>
								<select
									value={executionType}
									onChange={(e) =>
										setExecutionType(e.target.value)
									}
									className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-purple-40 focus:border-purple-100 outline-none text-[#26064A]"
								>
									<option value="">Select type...</option>
									<option value="Automated">Automated</option>
									<option value="Manual">Manual</option>
								</select>
							</div>
						</div>

						<div>
							<label className="block text-xs font-bold text-primary80 mb-1.5">
								Framework
							</label>
							<select
								value={framework}
								onChange={(e) => setFramework(e.target.value)}
								className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-purple-40 focus:border-purple-100 outline-none text-[#26064A]"
							>
								<option value="">Select framework...</option>
								<option value="SOX">SOX</option>
								<option value="IFC">IFC</option>
								<option value="ITGC">ITGC</option>
								<option value="Internal Audit">
									Internal Audit
								</option>
							</select>
						</div>

						<div>
							<label className="block text-xs font-bold text-primary80 mb-1.5">
								Key Control
							</label>
							<div className="flex gap-2">
								<button
									type="button"
									onClick={() => setIsKeyControl(true)}
									className={cn(
										'flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-semibold transition-all',
										isKeyControl
											? 'bg-amber-50 border-amber-300 text-amber-700'
											: 'bg-gray-50 border-gray-200 text-primary40 hover:border-amber-200 hover:bg-amber-50/50',
									)}
								>
									<Star
										className={cn(
											'w-3.5 h-3.5',
											isKeyControl
												? 'fill-amber-400 text-amber-400'
												: 'text-gray-300',
										)}
									/>
									Key
								</button>
								<button
									type="button"
									onClick={() => setIsKeyControl(false)}
									className={cn(
										'flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-semibold transition-all',
										!isKeyControl
											? 'bg-gray-100 border-gray-300 text-primary80'
											: 'bg-gray-50 border-gray-200 text-primary40 hover:border-gray-300 hover:bg-gray-100/50',
									)}
								>
									Non-Key
								</button>
							</div>
						</div>
					</div>
				</div>

				<div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
					<Button
						variant="outline"
						onClick={onClose}
						className="text-primary80"
					>
						Cancel
					</Button>
					<Button
						onClick={handleSave}
						disabled={!isValid}
						className="bg-purple-100 hover:bg-purple-80 text-white"
					>
						Save Control
					</Button>
				</div>
			</div>
		</div>
	);
}

// ─── Map Control Panel ────────────────────────────────────────────────────────

function MapControlPanel({ isOpen, onClose, onConfirm, controls }) {
	const [selectedId, setSelectedId] = useState(null);
	const [searchQuery, setSearchQuery] = useState('');

	useEffect(() => {
		if (isOpen) {
			setSelectedId(null);
			setSearchQuery('');
		}
	}, [isOpen]);

	const filteredControls = useMemo(
		() =>
			controls.filter(
				(c) =>
					c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
					c.description.toLowerCase().includes(searchQuery.toLowerCase()),
			),
		[controls, searchQuery],
	);

	if (!isOpen) return null;

	return (
		<div
			className={`fixed inset-0 z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
		>
			<div
				className="absolute inset-0 bg-[#26064A]/20 backdrop-blur-sm"
				onClick={onClose}
			/>
			<div
				className={`absolute inset-y-0 right-0 w-full max-w-4xl bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
			>
				<div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
					<div>
						<h2 className="text-lg font-bold text-[#26064A]">
							Map Control to Risk
						</h2>
						<p className="text-xs text-primary40">
							Select a global control to mitigate this risk context.
						</p>
					</div>
					<button
						onClick={onClose}
						className="text-primary40 hover:text-primary80 rounded-lg p-1 hover:bg-purple-4"
					>
						<X className="w-5 h-5" />
					</button>
				</div>

				<div className="flex-1 overflow-y-auto p-6 space-y-8 bg-gray-50/50">
					{/* AI Suggestions */}
					<section>
						<div className="flex items-center gap-2 mb-4">
							<Sparkles className="w-4 h-4 text-purple-100" />
							<h3 className="text-xs font-bold text-[#26064A] uppercase tracking-tight">
								AI Matching Priorities
							</h3>
						</div>
						<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
							{MOCK_SUGGESTIONS.map((sug) => {
								const control = controls.find(
									(c) => c.id === sug.controlId,
								);
								if (!control) return null;
								const isSelected = selectedId === control.id;
								return (
									<div
										key={sug.controlId}
										onClick={() => setSelectedId(control.id)}
										className={cn(
											'relative p-4 rounded-xl border-2 cursor-pointer transition-all',
											isSelected
												? 'border-purple-100 bg-white shadow-md'
												: 'border-transparent bg-white hover:border-purple-20 shadow-sm',
										)}
									>
										<div className="flex justify-between items-start mb-2">
											<h4 className="text-xs font-bold text-[#26064A] pr-2 leading-tight">
												{control.name}
											</h4>
											<span
												className={cn(
													'inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase',
													sug.match_band === 'Strong'
														? 'bg-purple-8 text-purple-100'
														: 'bg-blue-50 text-blue-700',
												)}
											>
												{sug.match_band}
											</span>
										</div>
										<p className="text-[10px] text-primary40 line-clamp-2 italic">
											"{sug.match_reason}"
										</p>
									</div>
								);
							})}
						</div>
					</section>

					{/* Search + List */}
					<section>
						<div className="flex items-center justify-between mb-4">
							<h3 className="text-xs font-bold text-[#26064A] uppercase tracking-tight">
								Control Library Search
							</h3>
							<div className="relative max-w-xs w-full">
								<Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-primary40" />
								<Input
									placeholder="Filter controls..."
									className="pl-8 text-xs border-gray-200 bg-white focus-visible:ring-purple-40 h-[34px]"
									value={searchQuery}
									onChange={(e) => setSearchQuery(e.target.value)}
								/>
							</div>
						</div>

						<div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
							<Table>
								<TableHeader>
									<TableRow className="bg-gray-50 hover:bg-gray-50 border-b border-gray-200">
										<TableHead className="w-10 px-4" />
										<TableHead className="px-6 text-[10px] font-bold text-primary40 uppercase tracking-widest">
											Control Details
										</TableHead>
										<TableHead className="px-6 text-[10px] font-bold text-primary40 uppercase tracking-widest">
											Business Process
										</TableHead>
										<TableHead className="px-6 text-[10px] font-bold text-primary40 uppercase tracking-widest">
											Status
										</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredControls.map((control) => {
										const isSelected = selectedId === control.id;
										return (
											<TableRow
												key={control.id}
												onClick={() =>
													setSelectedId(control.id)
												}
												className={cn(
													'cursor-pointer transition-colors',
													isSelected
														? 'bg-purple-4'
														: 'hover:bg-gray-50',
												)}
											>
												<TableCell className="px-4 py-4 w-10">
													<div
														className={cn(
															'w-4 h-4 rounded border flex items-center justify-center',
															isSelected
																? 'border-purple-100 bg-purple-100'
																: 'border-gray-300 bg-white',
														)}
													>
														{isSelected && (
															<Check className="w-3 h-3 text-white" />
														)}
													</div>
												</TableCell>
												<TableCell className="px-6 py-4">
													<div className="text-xs font-bold text-[#26064A]">
														{control.name}
													</div>
													<div className="text-[10px] text-primary40 mt-0.5">
														{control.id}
													</div>
												</TableCell>
												<TableCell className="px-6 py-4">
													<span className="text-xs font-medium text-purple-100">
														{control.businessProcess}
													</span>
												</TableCell>
												<TableCell className="px-6 py-4">
													<span
														className={cn(
															'inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase',
															control.workflowStatus ===
																'Ready'
																? 'bg-green-50 text-green-700'
																: 'bg-gray-50 text-gray-500',
														)}
													>
														{control.workflowStatus}
													</span>
												</TableCell>
											</TableRow>
										);
									})}
								</TableBody>
							</Table>
						</div>
					</section>
				</div>

				<div className="px-6 py-4 border-t border-gray-200 bg-white flex justify-end gap-3">
					<Button
						variant="ghost"
						onClick={onClose}
						className="text-primary40 hover:text-primary80"
					>
						Cancel
					</Button>
					<Button
						onClick={() => selectedId && onConfirm(selectedId)}
						disabled={!selectedId}
						className="bg-purple-100 hover:bg-purple-80 text-white px-6"
					>
						Confirm Mapping
					</Button>
				</div>
			</div>
		</div>
	);
}

// ─── Control Detail Page ──────────────────────────────────────────────────────

function ControlDetailPage({
	control,
	onBack,
	onUpdate,
	onAddWorkflow,
	onRemoveWorkflow,
}) {
	const [isRisksOpen, setIsRisksOpen] = useState(true);
	const [isRacmsOpen, setIsRacmsOpen] = useState(true);
	const [isEditing, setIsEditing] = useState(false);
	const [editForm, setEditForm] = useState({
		name: control.name,
		description: control.description,
		businessProcess: control.businessProcess || '',
		function: control.function || '',
	});

	const handleSave = () => {
		onUpdate({
			...control,
			name: editForm.name,
			description: editForm.description,
			businessProcess: editForm.businessProcess,
			function: editForm.function || null,
		});
		setIsEditing(false);
	};

	const handleCancel = () => {
		setEditForm({
			name: control.name,
			description: control.description,
			businessProcess: control.businessProcess || '',
			function: control.function || '',
		});
		setIsEditing(false);
	};

	const formatShortDate = (iso) =>
		new Intl.DateTimeFormat('en-US', {
			month: 'short',
			day: '2-digit',
			year: 'numeric',
		}).format(new Date(iso));

	const frameworkStyle = FRAMEWORK_STYLES[control.framework] || null;

	return (
		<div className="flex flex-col h-full w-full bg-white overflow-auto">
			{/* ── Header ── */}
			<div className="py-7 px-[200px]">
				<div>
					{/* ID chip */}
					<div className="mb-2">
						<span
							className="text-[11px] font-bold tracking-widest uppercase"
							style={{ color: 'rgba(106,18,205,0.5)' }}
						>
							{control.id}
						</span>
					</div>

					{/* Name + actions */}
					<div className="flex items-start justify-between gap-6">
						<div className="flex-1 min-w-0">
							{isEditing ? (
								<input
									type="text"
									value={editForm.name}
									onChange={(e) =>
										setEditForm({
											...editForm,
											name: e.target.value,
										})
									}
									className="text-[22px] font-bold border-b-2 border-purple-100 focus:outline-none w-full bg-transparent pb-0.5"
									style={{ color: '#26064A' }}
								/>
							) : (
								<h1
									className="text-[22px] font-bold leading-tight"
									style={{ color: '#26064A' }}
								>
									{control.name}
								</h1>
							)}
						</div>
						<div className="flex items-center gap-2 shrink-0 mt-1">
							{isEditing ? (
								<>
									<Button
										variant="outline"
										size="sm"
										onClick={handleCancel}
										className="text-primary80"
									>
										Cancel
									</Button>
									<Button
										size="sm"
										onClick={handleSave}
										className="bg-purple-100 hover:bg-purple-80 text-white"
									>
										Save
									</Button>
								</>
							) : (
								<Button
									variant="outline"
									size="sm"
									onClick={() => setIsEditing(true)}
									className="text-primary80 border-gray-200 hover:border-purple-40 hover:text-purple-100"
								>
									<Edit2 className="w-3.5 h-3.5 mr-1.5" />
									Edit Control
								</Button>
							)}
						</div>
					</div>

					{/* Description */}
					<div className="mt-3 mb-5">
						{isEditing ? (
							<textarea
								value={editForm.description}
								onChange={(e) =>
									setEditForm({
										...editForm,
										description: e.target.value,
									})
								}
								rows={2}
								className="text-[14px] leading-relaxed w-full bg-transparent border-b border-purple-100 focus:outline-none resize-none"
								style={{ color: 'rgba(38,6,74,0.55)' }}
							/>
						) : (
							<p
								className="text-[14px] leading-relaxed"
								style={{ color: 'rgba(38,6,74,0.55)' }}
							>
								{control.description}
							</p>
						)}
					</div>

					{/* Meta chips */}
					<div className="flex items-center justify-between gap-2">
						<div className="flex items-center gap-4">
							{control.framework && frameworkStyle && (
								<span
									className="inline-flex items-center px-2.5 py-1 rounded-lg text-[12px] font-semibold"
									style={frameworkStyle}
								>
									{control.framework}
								</span>
							)}
							{control.executionType && (
								<span
									className="inline-flex items-center px-2.5 py-1 rounded-lg text-[12px] font-semibold"
									style={
										EXECUTION_TYPE_STYLES[
											control.executionType
										] || EXECUTION_TYPE_STYLES['Manual']
									}
								>
									{control.executionType}
								</span>
							)}
							<div className="flex items-center gap-1.5">
								<span
									className="text-[12px] font-medium"
									style={{ color: 'rgba(38,6,74,0.4)' }}
								>
									Business Process
								</span>
								<span
									className="text-[13px] font-normal"
									style={{ color: 'rgba(38,6,74,0.6)' }}
								>
									{control.businessProcess}
								</span>
							</div>
						</div>
						<span
							className="text-[12px] font-medium shrink-0"
							style={{ color: 'rgba(38,6,74,0.35)' }}
						>
							Created {formatShortDate(control.createdAt)}
						</span>
					</div>
				</div>
			</div>

			{/* ── Content ── */}
			<div className="flex-1 px-[200px] py-8 w-full space-y-6">
				{/* Workflow Summary */}
				<section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
					<div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
						<div className="flex items-center gap-2.5">
							<h2 className="text-[15px] font-bold text-[#26064A]">
								Workflow Summary
							</h2>
							{control.workflows.length > 0 && (
								<span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[rgba(106,18,205,0.08)] text-purple-100">
									{control.workflows.length} Active
								</span>
							)}
						</div>
						<button
							onClick={() =>
								onAddWorkflow(
									control.id,
									'New Custom Workflow',
									'Manually defined execution path.',
								)
							}
							className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold text-purple-100 bg-[rgba(106,18,205,0.06)] hover:bg-[rgba(106,18,205,0.1)] transition-colors"
						>
							<Plus className="w-3.5 h-3.5" /> Add Workflow
						</button>
					</div>

					{control.workflows.length > 0 ? (
						<table className="w-full">
							<thead>
								<tr className="border-b border-gray-100 bg-gray-50">
									<th className="px-6 py-2.5 text-left text-[11px] font-bold text-primary40 tracking-[0.03em] uppercase">
										Workflow Name
									</th>
									<th className="px-6 py-2.5 text-left text-[11px] font-bold text-primary40 tracking-[0.03em] uppercase">
										Status
									</th>
									<th className="px-6 py-2.5 w-20" />
								</tr>
							</thead>
							<tbody>
								{control.workflows.map((wf, idx) => (
									<tr
										key={idx}
										className="border-b border-gray-50 hover:bg-[rgba(106,18,205,0.02)] transition-colors group"
									>
										<td className="px-6 py-3.5">
											<div className="flex items-center gap-2.5">
												<div className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
												<span className="text-[13px] font-medium text-primary80">
													{wf}
												</span>
											</div>
										</td>
										<td className="px-6 py-3.5">
											<span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-green-50 text-green-700">
												Active
											</span>
										</td>
										<td className="px-6 py-3.5">
											<div className="flex items-center gap-1 justify-end">
												<button className="text-primary40 hover:text-purple-100 p-1.5 rounded-lg hover:bg-purple-4 transition-colors">
													<ExternalLink className="w-3.5 h-3.5" />
												</button>
												<button
													onClick={() =>
														onRemoveWorkflow(
															control.id,
															wf,
														)
													}
													className="text-primary40 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
												>
													<Trash2 className="w-3.5 h-3.5" />
												</button>
											</div>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					) : (
						<div>
							<div
								className="py-10 flex flex-col items-center text-center gap-3"
								style={{
									background:
										'linear-gradient(to bottom, #FFFAEB, #ffffff)',
								}}
							>
								<div
									className="w-11 h-11 rounded-full flex items-center justify-center"
									style={{
										background:
											'radial-gradient(circle, #FEF3C7 0%, #FFFAEB 100%)',
									}}
								>
									<AlertTriangle className="w-5 h-5 text-amber-400" />
								</div>
								<div>
									<p
										className="text-[14px] font-medium mb-1"
										style={{ color: '#A74108' }}
									>
										No workflows linked
									</p>
									<p className="text-[12px] text-primary40">
										This control is not configured for execution.
									</p>
								</div>
							</div>
							{getSuggestedWorkflows(control).length > 0 && (
								<div className="px-6 pt-5 pb-4 border-t border-gray-100">
									<div className="flex items-center gap-2 mb-3">
										<Sparkles className="w-3.5 h-3.5 text-purple-100" />
										<h3 className="text-[13px] font-semibold text-[#26064A]">
											Suggested Workflows
										</h3>
									</div>
									<div className="space-y-2">
										{getSuggestedWorkflows(control).map(
											(sug, idx) => (
												<div
													key={idx}
													className="flex items-center justify-between px-4 py-3 rounded-xl bg-gray-50 border border-gray-100 hover:border-purple-40 hover:bg-[rgba(106,18,205,0.02)] transition-colors group"
												>
													<div className="min-w-0">
														<p className="text-[13px] font-semibold text-[#26064A] group-hover:text-purple-100 transition-colors">
															{sug.title}
														</p>
														<p className="text-[11px] text-primary40 mt-0.5">
															{sug.description}
														</p>
													</div>
													<button
														onClick={() =>
															onAddWorkflow(
																control.id,
																sug.title,
																sug.description,
															)
														}
														className="shrink-0 ml-4 inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-gray-200 text-purple-100 text-[11px] font-bold rounded-lg hover:bg-purple-100 hover:text-white hover:border-purple-100 transition-all"
													>
														<Plus className="w-3 h-3" />{' '}
														Add
													</button>
												</div>
											),
										)}
									</div>
								</div>
							)}
						</div>
					)}
				</section>

				{/* Usage */}
				<section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
					<div className="px-6 py-4 border-b border-gray-100">
						<h2 className="text-[15px] font-bold text-[#26064A]">
							Usage
						</h2>
					</div>
					{control.workflowStatus === 'Not Configured' ? (
						<div className="flex flex-col items-center justify-center py-10 text-center gap-2">
							<p className="text-[13px] text-primary40">
								No usage data available. Configure a workflow to link
								RACMs and risks.
							</p>
						</div>
					) : (
						<div className="divide-y divide-gray-100">
							{/* Linked RACMs */}
							<div>
								<button
									onClick={() => setIsRacmsOpen((o) => !o)}
									className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
								>
									<div className="flex items-center gap-2.5">
										<div
											className="w-7 h-7 rounded-lg flex items-center justify-center"
											style={{
												backgroundColor:
													'rgba(106,18,205,0.08)',
											}}
										>
											<ShieldCheck
												className="w-4 h-4"
												style={{ color: '#6a12cd' }}
											/>
										</div>
										<span className="text-[13px] font-semibold text-[#26064A]">
											Linked RACMs
										</span>
										<span
											className="text-[11px] font-bold px-2 py-0.5 rounded-full"
											style={{
												backgroundColor:
													'rgba(106,18,205,0.08)',
												color: '#6a12cd',
											}}
										>
											{control.racms.length}
										</span>
									</div>
									<ChevronDown
										className="w-4 h-4 text-primary40 transition-transform duration-200"
										style={{
											transform: isRacmsOpen
												? 'rotate(0deg)'
												: 'rotate(-90deg)',
										}}
									/>
								</button>
								{isRacmsOpen && (
									<div className="px-6 pb-3 pt-1">
										{control.racms.length > 0 ? (
											<ul className="space-y-0.5">
												{control.racms.map((racm, idx) => (
													<li key={idx}>
														<a
															href="#"
															className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium hover:bg-[rgba(106,18,205,0.04)] transition-colors group"
															style={{
																color: 'rgba(38,6,74,0.6)',
															}}
														>
															<LinkIcon className="w-3.5 h-3.5 shrink-0 text-primary40 group-hover:text-[#6a12cd]" />
															{racm}
														</a>
													</li>
												))}
											</ul>
										) : (
											<p className="text-[12px] text-primary40 py-2 pl-3">
												No linked RACMs
											</p>
										)}
									</div>
								)}
							</div>

							{/* Linked Risks */}
							<div>
								<button
									onClick={() => setIsRisksOpen((o) => !o)}
									className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
								>
									<div className="flex items-center gap-2.5">
										<div
											className="w-7 h-7 rounded-lg flex items-center justify-center"
											style={{
												backgroundColor:
													'rgba(106,18,205,0.08)',
											}}
										>
											<AlertTriangle
												className="w-4 h-4"
												style={{ color: '#6a12cd' }}
											/>
										</div>
										<span className="text-[13px] font-semibold text-[#26064A]">
											Linked Risks
										</span>
										<span
											className="text-[11px] font-bold px-2 py-0.5 rounded-full"
											style={{
												backgroundColor:
													'rgba(106,18,205,0.08)',
												color: '#6a12cd',
											}}
										>
											{control.linkedRisks.length}
										</span>
									</div>
									<ChevronDown
										className="w-4 h-4 text-primary40 transition-transform duration-200"
										style={{
											transform: isRisksOpen
												? 'rotate(0deg)'
												: 'rotate(-90deg)',
										}}
									/>
								</button>
								{isRisksOpen && (
									<div className="px-6 pb-3 pt-1">
										{control.linkedRisks.length > 0 ? (
											<ul className="space-y-0.5">
												{control.linkedRisks.map(
													(risk, idx) => (
														<li key={idx}>
															<a
																href="#"
																className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium hover:bg-[rgba(106,18,205,0.04)] transition-colors group"
																style={{
																	color: 'rgba(38,6,74,0.6)',
																}}
															>
																<LinkIcon className="w-3.5 h-3.5 shrink-0 text-primary40 group-hover:text-[#6a12cd]" />
																{risk}
															</a>
														</li>
													),
												)}
											</ul>
										) : (
											<p className="text-[12px] text-primary40 py-2 pl-3">
												No linked risks
											</p>
										)}
									</div>
								)}
							</div>
						</div>
					)}
				</section>
			</div>
		</div>
	);
}

// ─── Workflow Builder ─────────────────────────────────────────────────────────

function WorkflowBuilder({ context, onSave, onCancel }) {
	const [searchParams, setSearchParams] = useSearchParams();
	const [workflowName, setWorkflowName] = useState(context.suggestionTitle);
	const [description, setDescription] = useState(context.suggestionDesc);

	// Sync workflowName to URL for Header's Save button to read
	useEffect(() => {
		setSearchParams(
			(p) => {
				const n = new URLSearchParams(p);
				workflowName ? n.set('wfName', workflowName) : n.delete('wfName');
				return n;
			},
			{ replace: true },
		);
	}, [workflowName]);

	// Watch for ?wbSave=1 signal from Header's Save button
	useEffect(() => {
		if (searchParams.get('wbSave') === '1') {
			setSearchParams(
				(p) => {
					const n = new URLSearchParams(p);
					n.delete('wbSave');
					return n;
				},
				{ replace: true },
			);
			onSave(workflowName);
		}
	}, [searchParams]);

	return (
		<div className="flex flex-col h-full overflow-auto bg-white">
			<div className="flex-1 px-7 py-6 max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
				<div className="lg:col-span-2 space-y-6">
					<section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
						<h2 className="text-sm font-bold text-[#26064A] uppercase tracking-tight mb-4">
							Step 1: Core Configuration
						</h2>
						<div className="space-y-4">
							<div>
								<label className="block text-xs font-bold text-primary80 mb-1.5">
									Workflow Name
								</label>
								<Input
									value={workflowName}
									onChange={(e) => setWorkflowName(e.target.value)}
									className="border-gray-200 focus-visible:ring-purple-40 focus-visible:border-purple-100"
								/>
							</div>
							<div>
								<label className="block text-xs font-bold text-primary80 mb-1.5">
									Description
								</label>
								<textarea
									value={description}
									onChange={(e) => setDescription(e.target.value)}
									rows={3}
									className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-40 focus:border-purple-100"
								/>
							</div>
						</div>
					</section>

					<section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm opacity-50 cursor-not-allowed">
						<div className="flex items-center justify-between mb-4">
							<h2 className="text-sm font-bold text-[#26064A] uppercase tracking-tight">
								Step 2: Execution Logic
							</h2>
							<span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded font-bold uppercase">
								SQL Editor Locked
							</span>
						</div>
						<div className="h-48 bg-gray-50 rounded-xl border border-dashed border-gray-200 flex flex-col items-center justify-center text-center p-6">
							<ShieldCheck className="w-8 h-8 text-gray-300 mb-2" />
							<p className="text-xs text-primary40 max-w-xs">
								Execution data and SQL logic are inherited from the
								control intent. You can refine these after initial
								linking.
							</p>
						</div>
					</section>
				</div>

				<div className="space-y-5">
					<section className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
						<h2 className="text-sm font-bold text-[#26064A] uppercase tracking-tight mb-4">
							Control Context
						</h2>
						<div className="p-4 bg-purple-8 rounded-xl border border-purple-16">
							<h3 className="text-xs font-bold text-purple-100 mb-1">
								{context.controlName}
							</h3>
							<p className="text-[10px] text-purple-100/70 line-clamp-3 leading-relaxed">
								Initial template matches the intent of this control.
								Saving will automatically mark the control as "Ready"
								for audit.
							</p>
						</div>
					</section>

					<div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-start gap-2">
						<Sparkles className="w-4 h-4 text-blue-600 mt-0.5" />
						<p className="text-[11px] text-blue-700 leading-relaxed font-medium">
							Suggestion matched: "{context.suggestionTitle}"
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}

// ─── Column Filter ────────────────────────────────────────────────────────────

function ColumnFilter({ label, options, selectedValues, onChange }) {
	const [isOpen, setIsOpen] = useState(false);
	const ref = useRef(null);
	const hasActive = selectedValues.length > 0;

	useEffect(() => {
		function handleClickOutside(e) {
			if (ref.current && !ref.current.contains(e.target)) setIsOpen(false);
		}
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	const toggle = (opt) =>
		onChange(
			selectedValues.includes(opt)
				? selectedValues.filter((v) => v !== opt)
				: [...selectedValues, opt],
		);

	return (
		<div className="relative inline-flex items-center gap-1" ref={ref}>
			<span
				className={cn(
					'text-[11px] font-bold tracking-[0.03em]',
					hasActive ? 'text-purple-100' : 'text-primary40',
				)}
			>
				{label}
			</span>
			<button
				onClick={(e) => {
					e.stopPropagation();
					setIsOpen((o) => !o);
				}}
				className={cn(
					'rounded p-0.5 transition-colors',
					hasActive
						? 'text-purple-100'
						: 'text-gray-500 hover:text-primary80',
				)}
				title={`Filter by ${label}`}
			>
				<ListFilter className="size-4" />
				{hasActive && (
					<span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-purple-100" />
				)}
			</button>

			{isOpen && (
				<div className="absolute top-full left-0 mt-1 z-30 bg-white border border-gray-200 rounded-lg shadow-lg min-w-[180px] overflow-hidden">
					<div className="flex items-center justify-between px-3 py-2 border-b border-gray-100 sticky top-0 bg-white">
						<span className="text-[10px] font-bold text-primary40 uppercase tracking-wider">
							{label}
						</span>
						{hasActive && (
							<button
								onClick={() => onChange([])}
								className="text-[10px] text-purple-100 hover:text-purple-80 font-medium"
							>
								Clear
							</button>
						)}
					</div>
					<ul className="py-1 max-h-60 overflow-y-auto">
						{options.map((opt) => {
							const selected = selectedValues.includes(opt);
							return (
								<li
									key={opt}
									onClick={() => toggle(opt)}
									className="flex items-center gap-2 px-3 py-2 text-sm cursor-pointer hover:bg-purple-4"
								>
									<div
										className={cn(
											'w-4 h-4 rounded border flex items-center justify-center shrink-0',
											selected
												? 'bg-purple-100 border-purple-100'
												: 'border-gray-300',
										)}
									>
										{selected && (
											<Check className="w-3 h-3 text-white" />
										)}
									</div>
									<span className="text-primary80 truncate">
										{opt}
									</span>
								</li>
							);
						})}
					</ul>
				</div>
			)}
		</div>
	);
}

// ─── Main Control Library Page ────────────────────────────────────────────────

export default function ControlLibraryPage() {
	const [searchParams, setSearchParams] = useSearchParams();
	const [controls, setControls] = useState(MOCK_CONTROLS);
	const [isCreatePanelOpen, setIsCreatePanelOpen] = useState(false);

	// On new-tab load: detect ?wbuilder=1 and enter builder view
	useEffect(() => {
		if (searchParams.get('wbuilder') === '1') {
			const controlId = searchParams.get('wbControlId') || '';
			const controlName = searchParams.get('wbControlName') || '';
			const suggestionTitle =
				searchParams.get('wbSuggestionTitle') || 'New Custom Workflow';
			const suggestionDesc =
				searchParams.get('wbSuggestionDesc') ||
				'Manually defined execution path.';
			if (controlId) {
				setBuilderContext({
					controlId,
					controlName,
					suggestionTitle,
					suggestionDesc,
				});
				setCurrentView('workflow-builder');
			}
		}
	}, []);
	const [isMapPanelOpen, setIsMapPanelOpen] = useState(false);

	// Sync ?panel=create param from header button
	useEffect(() => {
		if (searchParams.get('panel') === 'create') {
			setIsCreatePanelOpen(true);
			setSearchParams(
				(p) => {
					const n = new URLSearchParams(p);
					n.delete('panel');
					return n;
				},
				{ replace: true },
			);
		}
		// Breadcrumb "Control Library" click clears ?detail → go back to list
		if (!searchParams.get('detail') && currentView === 'detail') {
			setCurrentView('list');
			setSelectedControlId(null);
		}
	}, [searchParams]);
	const [currentView, setCurrentView] = useState('list');
	const [selectedControlId, setSelectedControlId] = useState(null);
	const [builderContext, setBuilderContext] = useState(null);

	const searchQuery = searchParams.get('q') || '';
	const setSearchQuery = (val) =>
		setSearchParams(
			(p) => {
				const n = new URLSearchParams(p);
				val ? n.set('q', val) : n.delete('q');
				return n;
			},
			{ replace: true },
		);

	const [selectedStatuses, setSelectedStatuses] = useState([]);
	const [selectedTypes, setSelectedTypes] = useState([]);
	const [selectedProcesses, setSelectedProcesses] = useState([]);
	const [currentPage, setCurrentPage] = useState(1);
	const PAGE_SIZE = 10;
	const [selectedKeyControls, setSelectedKeyControls] = useState([]);

	const filterOptions = useMemo(() => {
		const processes = [
			...new Set(controls.map((c) => c.businessProcess)),
		].sort();
		return {
			processes,
			types: ['Manual', 'Automated', 'IT Dependent'],
			statuses: ['Ready', 'Not Configured'],
			keyControls: ['Key', 'Non-Key'],
		};
	}, [controls]);

	const filteredControls = useMemo(() => {
		setCurrentPage(1);
		return controls.filter((control) => {
			const searchLower = searchQuery.toLowerCase();
			const matchesSearch =
				!searchQuery ||
				control.name.toLowerCase().includes(searchLower) ||
				control.description.toLowerCase().includes(searchLower);
			const matchesStatus =
				selectedStatuses.length === 0 ||
				selectedStatuses.includes(control.status);
			const matchesType =
				selectedTypes.length === 0 ||
				selectedTypes.includes(control.executionType);
			const matchesProcess =
				selectedProcesses.length === 0 ||
				selectedProcesses.includes(control.businessProcess);
			const matchesKey =
				selectedKeyControls.length === 0 ||
				selectedKeyControls.includes(
					control.isKeyControl ? 'Key' : 'Non-Key',
				);
			return (
				matchesSearch &&
				matchesStatus &&
				matchesType &&
				matchesProcess &&
				matchesKey
			);
		});
	}, [
		searchQuery,
		selectedStatuses,
		selectedTypes,
		selectedProcesses,
		selectedKeyControls,
		controls,
	]);

	const totalPages = Math.max(1, Math.ceil(filteredControls.length / PAGE_SIZE));
	const pagedControls = filteredControls.slice(
		(currentPage - 1) * PAGE_SIZE,
		currentPage * PAGE_SIZE,
	);

	const formatDate = (isoString) =>
		new Intl.DateTimeFormat('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
		}).format(new Date(isoString));

	const handleViewControl = (id) => {
		const control = controls.find((c) => c.id === id);
		setSelectedControlId(id);
		setCurrentView('detail');
		setSearchParams(
			(p) => {
				const n = new URLSearchParams(p);
				n.set('detail', id);
				if (control) n.set('detailName', control.name);
				return n;
			},
			{ replace: true },
		);
	};
	const handleUpdateControl = (updated) =>
		setControls(controls.map((c) => (c.id === updated.id ? updated : c)));

	const handleAddWorkflow = (controlId, suggestionTitle, suggestionDesc) => {
		const control = controls.find((c) => c.id === controlId);
		if (control) {
			const params = new URLSearchParams();
			params.set('wbuilder', '1');
			params.set('wbControlId', controlId);
			params.set('wbControlName', control.name);
			params.set(
				'wbSuggestionTitle',
				suggestionTitle || 'New Custom Workflow',
			);
			params.set(
				'wbSuggestionDesc',
				suggestionDesc || 'Manually defined execution path.',
			);
			window.open(
				window.location.pathname + '?' + params.toString(),
				'_blank',
			);
		}
	};

	const handleRemoveWorkflow = (controlId, workflowName) => {
		setControls(
			controls.map((c) => {
				if (c.id === controlId) {
					const remaining = c.workflows.filter((w) => w !== workflowName);
					return {
						...c,
						workflows: remaining,
						workflowStatus:
							remaining.length > 0 ? 'Ready' : 'Not Configured',
					};
				}
				return c;
			}),
		);
	};

	const handleSaveWorkflow = (controlId, workflowName) => {
		setControls(
			controls.map((c) => {
				if (c.id === controlId)
					return {
						...c,
						workflows: [...c.workflows, workflowName],
						workflowStatus: 'Ready',
					};
				return c;
			}),
		);
		setCurrentView('detail');
		setSelectedControlId(controlId);
		setBuilderContext(null);
	};

	const handleCreateControl = (data) => {
		const now = new Date().toISOString();
		const newControl = {
			id: `CTRL-${String(controls.length + 1).padStart(3, '0')}`,
			...data,
			createdAt: now,
			updatedAt: now,
			usageCount: 0,
			workflowStatus: 'Not Configured',
			isKeyControl: data.isKeyControl ?? false,
			lastUsed: now,
			racms: [],
		};
		setControls([...controls, newControl]);
		setIsCreatePanelOpen(false);
	};

	// Detail view
	if (currentView === 'detail' && selectedControlId) {
		const control = controls.find((c) => c.id === selectedControlId);
		if (control) {
			return (
				<>
					<ControlDetailPage
						control={control}
						onBack={() => {
							setCurrentView('list');
							setSelectedControlId(null);
							setSearchParams(
								(p) => {
									const n = new URLSearchParams(p);
									n.delete('detail');
									n.delete('detailName');
									return n;
								},
								{ replace: true },
							);
						}}
						onUpdate={handleUpdateControl}
						onAddWorkflow={handleAddWorkflow}
						onRemoveWorkflow={handleRemoveWorkflow}
					/>
					<MapControlPanel
						isOpen={isMapPanelOpen}
						onClose={() => setIsMapPanelOpen(false)}
						onConfirm={(id) => {
							console.log('mapped', id);
							setIsMapPanelOpen(false);
						}}
						controls={controls}
					/>
				</>
			);
		}
	}

	// Workflow builder
	if (currentView === 'workflow-builder' && builderContext) {
		return (
			<WorkflowBuilder
				context={builderContext}
				onCancel={() => {
					if (searchParams.get('wbuilder') === '1') {
						window.close();
						return;
					}
					setCurrentView('detail');
					setSelectedControlId(builderContext.controlId);
					setBuilderContext(null);
				}}
				onSave={(wfName) => {
					handleSaveWorkflow(builderContext.controlId, wfName);
					if (searchParams.get('wbuilder') === '1') {
						window.close();
						return;
					}
				}}
			/>
		);
	}

	// List view
	return (
		<div className="flex flex-col h-full justify-center overflow-x-hidden w-full bg-white px-[200px]">
			{/* Page header */}
			<div className="flex items-center justify-between py-0 flex-shrink-0">
				<div className="flex items-center bg-white border border-gray-200 rounded-lg h-9 pl-3 pr-3 w-56">
					<Search className="w-3.5 h-3.5 text-primary40 mr-2 flex-shrink-0" />
					<input
						placeholder="Search controls, risks..."
						className="border-none outline-none text-[13px] text-primary80 bg-transparent w-full placeholder:text-primary40"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
					/>
				</div>
				<div className="flex items-center gap-3">
					<Button
						variant="outline"
						className="h-9 px-4 text-sm font-medium text-primary80 border-gray-200 flex items-center gap-1.5"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="15"
							height="15"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
							<polyline points="7 10 12 15 17 10" />
							<line x1="12" y1="15" x2="12" y2="3" />
						</svg>
						Export
					</Button>
					<Button
						className="h-9 px-4 text-sm font-medium text-white rounded-lg flex items-center gap-1.5"
						style={{ backgroundColor: '#6a12cd' }}
						onClick={() => setIsCreatePanelOpen(true)}
					>
						<Plus className="w-4 h-4" />
						New Control
					</Button>
				</div>
			</div>

			{/* KPI cards */}
			<div className="flex items-center gap-4 py-4 border-b border-gray-200 flex-shrink-0">
				{/* Key Controls */}
				<div className="flex w-full items-center gap-4 bg-white border border-gray-200 rounded-2xl px-5 py-4">
					<div
						className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
						style={{ background: 'rgba(251,191,36,0.12)' }}
					>
						<ShieldCheck
							className="w-5 h-5"
							style={{ color: '#d97706' }}
						/>
					</div>
					<div>
						<p
							className="text-[20px] font-bold text-[#26064A]"
							style={{ lineHeight: '24px' }}
						>
							{
								controls.filter((c) => c.workflowStatus === 'Ready')
									.length
							}
						</p>
						<p
							className="text-[12px] font-semibold text-primary40 mt-1"
							style={{ lineHeight: '16px' }}
						>
							Key Controls
						</p>
					</div>
				</div>

				{/* Automated */}
				<div className="flex w-full items-center gap-4 bg-white border border-gray-200 rounded-2xl px-5 py-4">
					<div
						className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
						style={{ background: 'rgba(59,130,246,0.08)' }}
					>
						<Zap className="w-5 h-5 text-blue-500" />
					</div>
					<div>
						<p
							className="text-[20px] font-bold text-[#26064A]"
							style={{ lineHeight: '24px' }}
						>
							{
								controls.filter(
									(c) => c.executionType === 'Automated',
								).length
							}
						</p>
						<p
							className="text-[12px] font-semibold text-primary40 mt-1"
							style={{ lineHeight: '16px' }}
						>
							Automated
						</p>
					</div>
				</div>

				{/* Total */}
				<div className="flex w-full items-center gap-4 bg-white border border-gray-200 rounded-2xl px-5 py-4">
					<div
						className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
						style={{ background: 'rgba(106,18,205,0.08)' }}
					>
						<LayoutGrid
							className="w-5 h-5"
							style={{ color: '#6a12cd' }}
						/>
					</div>
					<div>
						<p
							className="text-[20px] font-bold text-[#26064A]"
							style={{ lineHeight: '24px' }}
						>
							{controls.length}
						</p>
						<p
							className="text-[12px] font-semibold text-primary40 mt-1"
							style={{ lineHeight: '16px' }}
						>
							Total
						</p>
					</div>
				</div>
			</div>

			{/* Table */}
			<div className="flex-1 overflow-x-auto">
				<Table className="w-max min-w-full">
					<TableHeader>
						<TableRow className="border-b border-gray-200 bg-gray-50 hover:bg-gray-50">
							<TableHead className="h-10 px-4 text-[11px] font-bold tracking-[0.03em] text-primary40 whitespace-nowrap">
								<button className="flex items-center gap-1 group hover:text-primary80 transition-colors">
									Control Name{' '}
									<ArrowUpDown className="w-3 h-3 opacity-50 group-hover:opacity-100" />
								</button>
							</TableHead>
							<TableHead className="h-10 px-4 whitespace-nowrap">
								<ColumnFilter
									label="Business Process"
									options={filterOptions.processes}
									selectedValues={selectedProcesses}
									onChange={setSelectedProcesses}
								/>
							</TableHead>
							<TableHead className="h-10 px-4 whitespace-nowrap">
								<ColumnFilter
									label="Control Type"
									options={filterOptions.types}
									selectedValues={selectedTypes}
									onChange={setSelectedTypes}
								/>
							</TableHead>
							<TableHead className="h-10 px-4 whitespace-nowrap">
								<ColumnFilter
									label="Key Control"
									options={filterOptions.keyControls}
									selectedValues={selectedKeyControls}
									onChange={setSelectedKeyControls}
								/>
							</TableHead>
							<TableHead className="h-10 px-4 whitespace-nowrap">
								<ColumnFilter
									label="Status"
									options={filterOptions.statuses}
									selectedValues={selectedStatuses}
									onChange={setSelectedStatuses}
								/>
							</TableHead>
							<TableHead className="h-10 px-4 text-[11px] font-bold tracking-[0.03em] text-primary40 whitespace-nowrap">
								Framework
							</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{filteredControls.length > 0 ? (
							pagedControls.map((control) => {
								const shortId = control.id
									.replace('CTRL-0', 'C-0')
									.replace('CTRL-', 'C-');
								const domainColor =
									DOMAIN_COLORS[control.businessProcess] ||
									'#9ca3af';
								const typeStyle =
									EXECUTION_TYPE_STYLES[control.executionType] ||
									EXECUTION_TYPE_STYLES['Manual'];
								const statusCfg =
									STATUS_CONFIG[control.status] ||
									STATUS_CONFIG['Not Configured'];
								const frameworkStyle = FRAMEWORK_STYLES[
									control.framework
								] || {
									backgroundColor: '#F1F5F9',
									color: '#334155',
									borderRadius: '8px',
								};
								return (
									<TableRow
										key={control.id}
										onClick={() => handleViewControl(control.id)}
										className="border-b border-gray-100 hover:bg-purple-4 transition-colors group cursor-pointer h-[52px]"
									>
										<TableCell className="px-4 py-0 whitespace-nowrap">
											<div className="text-[14px] font-medium text-[#26064A]">
												{control.name}
											</div>
											<div
												className="text-[11px] font-normal mt-0.5"
												style={{
													color: 'rgba(38,6,74,0.45)',
												}}
											>
												{shortId}
											</div>
										</TableCell>
										<TableCell className="px-4 py-0 whitespace-nowrap">
											<span
												className="text-[13px] font-normal"
												style={{
													color: 'rgba(38,6,74,0.6)',
												}}
											>
												{control.businessProcess}
											</span>
										</TableCell>
										<TableCell className="px-4 py-0 whitespace-nowrap">
											<span
												className="inline-flex items-center px-2.5 py-1 text-[12px] font-semibold"
												style={typeStyle}
											>
												{control.executionType}
											</span>
										</TableCell>
										<TableCell className="px-4 py-0 whitespace-nowrap">
											{control.isKeyControl ? (
												<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[12px] font-semibold bg-amber-50 text-amber-600 border border-amber-100">
													<Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
													Key
												</span>
											) : (
												<span className="text-[12px] text-primary40 font-medium">
													Non-Key
												</span>
											)}
										</TableCell>
										<TableCell className="px-4 py-0 whitespace-nowrap">
											<span
												className="inline-flex items-center px-2.5 py-1 text-[12px] font-semibold"
												style={statusCfg}
											>
												{control.status}
											</span>
										</TableCell>
										<TableCell className="px-4 py-0 whitespace-nowrap">
											{control.framework ? (
												<span
													className="inline-flex items-center px-2.5 py-1 text-[12px] font-semibold"
													style={frameworkStyle}
												>
													{control.framework}
												</span>
											) : (
												<span className="text-[12px] text-primary40">
													—
												</span>
											)}
										</TableCell>
									</TableRow>
								);
							})
						) : (
							<TableRow>
								<TableCell colSpan={7} className="h-48 text-center">
									<div className="flex flex-col items-center justify-center gap-3">
										<Search className="w-8 h-8 text-gray-300" />
										<p className="text-sm font-semibold text-[#26064A]">
											No controls found
										</p>
										<p className="text-sm text-primary40">
											Try adjusting your search or filters.
										</p>
									</div>
								</TableCell>
							</TableRow>
						)}
					</TableBody>
				</Table>
			</div>

			{/* Footer */}
			<div className="flex items-center justify-between px-7 py-3 border-t border-gray-200 bg-white flex-shrink-0">
				<span className="text-[12.5px] text-primary40">
					Showing{' '}
					<span className="font-semibold text-primary80">
						{Math.min(
							(currentPage - 1) * PAGE_SIZE + 1,
							filteredControls.length,
						)}
						–{Math.min(currentPage * PAGE_SIZE, filteredControls.length)}
					</span>{' '}
					of{' '}
					<span className="font-semibold text-primary80">
						{filteredControls.length}
					</span>{' '}
					findings
				</span>
				<div className="flex items-center gap-2">
					<span className="text-[12.5px] text-primary40">
						Page {currentPage} of {totalPages}
					</span>
					<button
						onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
						disabled={currentPage === 1}
						className="p-1 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
					>
						<ChevronDown className="w-4 h-4 text-primary40 rotate-90" />
					</button>
					<button
						onClick={() =>
							setCurrentPage((p) => Math.min(totalPages, p + 1))
						}
						disabled={currentPage === totalPages}
						className="p-1 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
					>
						<ChevronDown className="w-4 h-4 text-primary40 -rotate-90" />
					</button>
				</div>
			</div>

			{/* Panels */}
			<CreateControlPanel
				isOpen={isCreatePanelOpen}
				onClose={() => setIsCreatePanelOpen(false)}
				onSave={handleCreateControl}
				existingControls={controls}
			/>
			<MapControlPanel
				isOpen={isMapPanelOpen}
				onClose={() => setIsMapPanelOpen(false)}
				onConfirm={(id) => {
					console.log('mapped', id);
					setIsMapPanelOpen(false);
				}}
				controls={controls}
			/>
		</div>
	);
}
