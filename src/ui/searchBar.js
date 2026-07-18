import { Logger } from '../utils/logger.js';
import { CONSTANTS } from '../utils/constants.js';

/**
 * UI Search Controller Component
 * Implements view model bindings, interface toggle hooks, and entry tracking.
 */
export const SearchBarUI = {
  form: null,
  input: null,
  clearBtn: null,
  onSubmitCallback: null,

  /**
   * Binds layout listeners to structural search form nodes.
   * @param {function} onSubmitCallback - Trigger method executing coordinate search.
   */
  initialize(onSubmitCallback) {
    const ctx = CONSTANTS.MODULE_CONTEXTS.UI;
    Logger.info(ctx, 'Binding event hooks to search layout components...');

    this.form = document.getElementById(CONSTANTS.DOM_IDS.SEARCH_FORM);
    this.input = document.getElementById(CONSTANTS.DOM_IDS.SEARCH_INPUT);
    this.clearBtn = document.getElementById(CONSTANTS.DOM_IDS.CLEAR_SEARCH_BTN);
    this.onSubmitCallback = onSubmitCallback;

    if (!this.form || !this.input || !this.clearBtn) {
      Logger.warn(ctx, 'Search component layout references not found in current DOM configuration.');
      return;
    }

    // Capture standard submission routines
    this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
    
    // Track internal character balance to manage clear layout visibility states
    this.input.addEventListener('input', () => this.evaluateClearButtonVisibility());
    
    // Clear field button bindings
    this.clearBtn.addEventListener('click', () => this.resetSearchState());
  },

  /**
   * Sanitizes submissions and dispatches valid queries to upstream handlers.
   * @param {Event} event - Intercepted submission payload.
   */
  handleFormSubmit(event) {
    event.preventDefault();
    if (typeof this.onSubmitCallback === 'function') {
      const query = this.input.value;
      this.onSubmitCallback(query);
    }
  },

  /**
   * Updates clear button visibility depending on the input character count.
   */
  evaluateClearButtonVisibility() {
    if (this.input.value.length > 0) {
      this.clearBtn.classList.remove('hidden');
    } else {
      this.clearBtn.add('hidden');
    }
  },

  /**
   * Clears the input field and hides the clear button.
   */
  resetSearchState() {
    this.input.value = '';
    this.clearBtn.classList.add('hidden');
    this.input.focus();
  }
};