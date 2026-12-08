import { compose } from '@wordpress/compose';
import {
	withSelect,
	withDispatch,
	useSelect,
	useDispatch,
} from '@wordpress/data';
import { useState, memo, useEffect } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import {
	ArrowPathIcon,
	XMarkIcon,
} from '@heroicons/react/24/outline';
import { STORE_KEY } from '../../../store';
import { error } from '../../../utils/logger';
import ActionButton from './header-action-button';
import HeaderAIDropdown from './header-ai-dropdown';
import {
	classNames,
	clearSessionStorage,
	// getAstraSitesProStatus,
	// getSpectraProStatus,
} from '../../../utils/helpers';
import HeaderCreditStatus from '../credits/header-credit-status';
import VersionToggle from '../version-toggle';

const { post } = wp.ajax;

const HeaderActionButtons = ( {
	setNotice,
	dynamicContentSyncStatus,
	// currentScreen,
	// showPagesOnboarding,
	// skipZipAiOnboarding,
	adaptiveMode,
	disableAi,
} ) => {
	// const astraSitesProStatus = getAstraSitesProStatus();
	// const spectraProStatus = getSpectraProStatus();

	const handleBeforeUnload = ( event ) => {
		event.returnValue = __(
			'Are you sure you want to cancel the content generation process?',
			'ast-block-templates'
		);
		return event;
	};
	useEffect( () => {
		if ( Object.values( dynamicContentSyncStatus ).some( ( item ) => !! item ) ) {
			window.addEventListener( 'beforeunload', handleBeforeUnload );

			return () =>
				window.removeEventListener( 'beforeunload', handleBeforeUnload );
		}
	}, [ dynamicContentSyncStatus ] );
	const {
		setTogglePopup,
		setBackgroundSyncStatus,
		initializeBlocksAndSites,
	} = useDispatch( STORE_KEY );
	const { stepData, syncProgressStatus } = useSelect( ( select ) => {
		const { getOnboardingAI, getBackgroundSyncStatus } = select( STORE_KEY );
		return {
			...getOnboardingAI(),
			syncProgressStatus: getBackgroundSyncStatus(),
		};
	}, [] );

	const defaultText =
		syncProgressStatus === 'yes'
			? 'Library syncing is in progress. Refresh the page for updates.'
			: 'Sync Library';

	const [ selfState, selfSetState ] = useState( {
		isProcessing: '',
		buttonText: defaultText,
	} );

	const { isProcessing, buttonText } = selfState;

	/**
	 * Import Site
	 * @param {number} i
	 * @param {number} total
	 */
	const importSite = async ( i, total ) => {
		const response = await post( {
			action: 'ast-block-templates-import-sites',
			page_no: i,
			_ajax_nonce: ast_block_template_vars._ajax_nonce,
		} );

		if ( response?.status ) {
			// Updated UI.
			selfSetState( {
				isProcessing: 'process',
				buttonText: `Imported ${ i } of ${ total } site..`,
			} );
			return true;
		}

		// Updated UI.
		selfSetState( {
			isProcessing: 'error',
			buttonText: `Error ${ response?.data }`,
		} );
		return false;
	};

	/**
	 * Reload the store once every page is saved, then mark the sync complete.
	 */
	const completeSync = async () => {
		// Reload in small batches; the sync response no longer carries the library.
		await initializeBlocksAndSites( true );
		setNotice( {
			type: 'success',
		} );
		//setting the sync progress to no so as to remove the Syncing badge.
		setBackgroundSyncStatus( 'no' );
		// Updated UI.
		selfSetState( {
			isProcessing: 'complete',
			buttonText: 'Sync Complete',
		} );
	};

	/**
	 * Get Block Count
	 */
	const sitesCount = async () => {
		await post( {
			action: 'ast-block-templates-get-sites-request-count',
			_ajax_nonce: ast_block_template_vars._ajax_nonce,
		} )
			.done( async ( response ) => {
				if ( response.status ) {
					// Updated UI.
					selfSetState( {
						isProcessing: 'process',
						buttonText: 'Importing Sites..',
					} );

					const total = response.data;
					const requests = [];

					for ( let i = 1; i <= total; i++ ) {
						requests.push( importSite( i, total ) );
					}

					// Pages finish out of order, so wait for all of them before reloading.
					const results = await Promise.allSettled( requests );
					const failed = results.find(
						( result ) =>
							result.status === 'rejected' || ! result.value
					);

					if ( ! failed ) {
						await completeSync();
					} else if ( failed.status === 'rejected' ) {
						error( 'fail', failed.reason );
						selfSetState( {
							isProcessing: 'error',
							buttonText: 'Importing Sites Failed',
						} );
					}
				} else {
					// Updated UI.
					selfSetState( {
						isProcessing: 'complete',
						buttonText: 'Importing Sites Failed',
					} );
				}
			} )
			.fail( ( response ) => {
				error( 'fail', response );
			} );
	};

	/**
	 * Import Blocks
	 *
	 * @param {number} i
	 * @param {number} total
	 */
	const importBlock = async ( i, total ) => {
		await post( {
			action: 'ast-block-templates-import-blocks',
			page_no: i,
			_ajax_nonce: ast_block_template_vars._ajax_nonce,
		} ).done( ( response ) => {
			if ( response.status ) {
				// Updated UI.
				selfSetState( {
					isProcessing: 'process',
					buttonText: `Imported ${ i } of ${ total } block..`,
				} );

				if ( i === total ) {
					sitesCount();
				}
			} else {
				// Updated UI.
				selfSetState( {
					isProcessing: 'error',
					buttonText: `Error ${ response.data }`,
				} );
			}
		} );
	};

	const syncStart = async () => {
		try {
			await post( {
				action: 'ast-block-templates-check-sync-library-status',
				_ajax_nonce: ast_block_template_vars._ajax_nonce,
			} )
				.done( async ( response ) => {
					if ( response.status ) {
						if ( 'updated' === response.data ) {
							selfSetState( {
								isProcessing: 'complete',
								buttonText: 'Library is up-to date!',
							} );
							setNotice( {
								type: 'success',
							} );
							setBackgroundSyncStatus( 'no' );
						} else {
							const total = response.data.pages;
							for ( let i = 1; i <= total; i++ ) {
								await importBlock( i, total );
							}
						}
					} else {
						setNotice( {
							type: 'error',
							message: `Error! ${ response.message }`,
						} );
						// Complete.
						selfSetState( {
							isProcessing: 'complete',
							buttonText: `Error! ${ response.message }`,
						} );
					}
				} )
				.fail( ( response ) => {
					error( 'fail', response );
				} );
		} catch ( err ) {
			error( 'Complete: Failed', err );
		}
	};

	const handleClosePopup = () => {
		setTogglePopup();
		document
			.getElementById( 'ast-block-templates-modal-wrap' )
			.classList.remove( 'open' );
		document.body.classList.remove( 'ast-block-templates-modal-open' );

		// Remove the pattern/page id from session storage.
		clearSessionStorage( 'ast-import-id' );
		clearSessionStorage( 'ast-free-ai-content' );
		clearSessionStorage( 'ast-sites-visible-items' );
		clearSessionStorage( 'ast-sites-scroll-position' );
		clearSessionStorage( 'ast-pages-scroll-position' );
		clearSessionStorage( 'ast-pages-visible-items' );
	};

	const handleSyncLibrary = ( event ) => {
		event.preventDefault();

		if ( Object.values( dynamicContentSyncStatus ).some( ( item ) => !! item ) ) {
			return;
		}

		setNotice( {
			type: 'info',
		} );

		// Updated UI.
		selfSetState( {
			isProcessing: 'process',
			buttonText: 'Syncing library..',
		} );

		// Process sync.
		syncStart();
	};

	const showSyncLibraryButton = () => {
		let isShowBtn = true;

		if ( stepData.token ) {
			isShowBtn = true;
		}

		return isShowBtn;
	};

	return (
		<div className="justify-self-end flex items-center gap-0.5 sm:gap-1 md:gap-3 w-max">
			<span className="hidden md:inline">
				<VersionToggle />
			</span>
			<span className="hidden sm:inline">
				{ adaptiveMode && ! disableAi && <HeaderCreditStatus /> }
			</span>
			{ showSyncLibraryButton() && (
				<ActionButton
					className={ classNames(
						'relative',
						'process' === isProcessing && 'cursor-not-allowed'
					) }
					disabled={ Object.values( dynamicContentSyncStatus ).some(
						( item ) => !! item
					) }
					tooltip={ defaultText }
					{ ...( isProcessing !== 'process' && {
						onClick: handleSyncLibrary,
					} ) }
				>
					<span
						className={ classNames(
							'inline-flex',
							isProcessing === 'process' && 'animate-spin'
						) }
					>
						<ArrowPathIcon className="h-6 w-6" />
					</span>
					<span className="sr-only">{ buttonText }</span>
					{ syncProgressStatus === 'yes' && (
						<div className="absolute bottom-0.5 flex justify-center items-center gap-2 px-1 pb-px rounded border border-solid border-credit-warning bg-credit-warning shadow-sync-badge">
							<span className="text-white text-[10px] font-medium leading-[15px]">
								{ __( 'Syncing', 'ast-block-templates' ) }
							</span>
						</div>
					) }
				</ActionButton>
			) }
			<span className="sm:flex hidden">
				<HeaderAIDropdown />
			</span>
			{ /* Vertical divider */ }
			<div className="w-px h-5 bg-border-primary" />

			<ActionButton onClick={ handleClosePopup } tooltip="Close">
				<XMarkIcon className="size-4 sm:size-6" />
			</ActionButton>
		</div>
	);
};

export default compose(
	withDispatch( ( dispatch ) => {
		const { setNotice } = dispatch( STORE_KEY );

		const {
			setAllPages,
			setSitePreview,
			setCurrentScreen,
			setFilterPagesBySearchTerm,
			setFilterBlocksBySearchTerm,
			setOnboardingAiPopup,
		} = dispatch( STORE_KEY );
		return {
			setNotice,
			updateCurrentScreen( currentScreen ) {
				setAllPages( [] );
				setSitePreview( {} );
				setFilterPagesBySearchTerm( '' );
				setFilterBlocksBySearchTerm( '' );
				setCurrentScreen( currentScreen );
			},
			setOnboardingAiPopup,
		};
	} ),
	withSelect( ( select ) => {
		const {
			getNotice,
			getDynamicContentSyncStatus,
			getCurrentScreen,
			getShowPagesOnboarding,
			getAdaptiveMode,
			getDisableAi,
		} = select( STORE_KEY );
		return {
			notice: getNotice(),
			dynamicContentSyncStatus: getDynamicContentSyncStatus(),
			currentScreen: getCurrentScreen(),
			showPagesOnboarding: getShowPagesOnboarding(),
			adaptiveMode: getAdaptiveMode(),
			disableAi: getDisableAi(),
		};
	} )
)( memo( HeaderActionButtons ) );
