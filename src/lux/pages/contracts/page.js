import {html, css, isServer, nothing} from 'lit';
import {customElement, state} from 'lit/decorators.js';
import {
  AIUXElement,
  decorators
} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';
import '@servicenow/aiux-components-tabs';
import '@servicenow/aiux-components-empty-state-content';
import {setDocumentTitle} from '../../utils/document-title.js';
import {CONTRACT, PRODUCTS} from '../../utils/mock-contract-data.js';

const {global, title} = decorators;

@customElement('x-2355733-demo-app-demo-app-contracts-page')
@title('Contracts')
@global(false)
export default class ContractsPage extends AIUXElement {
  static styles = css`
    :host {
      display: block;
      min-height: 100%;
      container-type: inline-size;
    }

    .meter-chart {
      display: block;
      width: 100%;
      height: auto;
    }

    .meter-track {
      stroke: currentColor;
    }

    .meter-value {
      stroke: currentColor;
    }

    .meter-center {
      position: absolute;
      inset-inline: 0;
      bottom: 0;
      text-align: center;
    }

    .account-progress {
      min-width: 6rem;
      width: 100%;
      height: 0.75rem;
    }

    @media (any-pointer: coarse) {
      .product-control {
        min-height: 48px;
      }
    }

    .export-button:focus-visible,
    .support-link:focus-visible,
    .account-link:focus-visible {
      outline: 2px solid currentColor;
      outline-offset: 2px;
    }

    @media (any-pointer: coarse) {
      .export-button,
      .support-link,
      .account-link {
        min-width: 48px;
        min-height: 48px;
      }
    }

    @media (forced-colors: active) {
      .contract-panel {
        border: 2px solid ButtonBorder;
        background-color: Canvas;
        color: CanvasText;
      }

      .meter-chart {
        forced-color-adjust: none;
      }

      .meter-track {
        stroke: ButtonBorder;
      }

      .meter-value {
        stroke: Highlight;
      }

      .account-table th {
        border: 1px solid ButtonBorder;
        background-color: ButtonFace;
        color: ButtonText;
      }

      .account-table td {
        border: 1px solid ButtonBorder;
        background-color: Canvas;
        color: CanvasText;
      }

      .account-progress {
        border: 1px solid ButtonBorder;
        accent-color: Highlight;
      }

      .export-button {
        forced-color-adjust: none;
        border: 2px solid ButtonBorder;
        background-color: ButtonFace;
        color: ButtonText;
      }

      .export-button:hover {
        border-color: Highlight;
        background-color: Highlight;
        color: HighlightText;
      }

      .export-button:focus-visible {
        border-color: Highlight;
        outline: 2px solid Highlight;
        outline-offset: 2px;
      }

      .export-button:active {
        border-color: SelectedItem;
        background-color: SelectedItem;
        color: SelectedItemText;
      }

      .export-button:disabled {
        border-color: GrayText;
        background-color: ButtonFace;
        color: GrayText;
      }

      .support-link {
        color: LinkText;
      }
    }
  `;

  @state() _exportStatus = '';
  @state() _activeConsumption = 'consumption';
  @state() _activeContractTab = 'overview';
  @state() _productSearch = '';
  @state() _productPricingGroup = 'all';
  @state() _productMeterType = 'all';
  @state() _productSort = 'name-asc';

  _formatters = null;

  static async loader(ctx) {
    return {basePath: ctx.basePath};
  }

  firstUpdated() {
    setDocumentTitle(i18n.getMessage('Contract overview'));
  }

  _getLocale() {
    if (isServer) return 'en';

    const rawLocale =
      this.getAttribute('lang') || document.documentElement.lang || 'en';
    const [canonicalLocale] = Intl.getCanonicalLocales(
      rawLocale.replace(/_/g, '-')
    );
    return new Intl.Locale(canonicalLocale).toString();
  }

  _getFormatters() {
    const locale = this._getLocale();
    if (this._formatters?.locale === locale) return this._formatters;

    this._formatters = {
      locale,
      money: new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: CONTRACT.currency,
        maximumFractionDigits: 0
      }),
      productMoney: new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: CONTRACT.currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }),
      productCollator: new Intl.Collator(locale, {
        numeric: true,
        sensitivity: 'base'
      }),
      percent: new Intl.NumberFormat(locale, {
        style: 'percent',
        maximumFractionDigits: 2
      }),
      dateRange: new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeZone: 'UTC'
      }),
      updated: new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'UTC',
        timeZoneName: 'short'
      })
    };

    return this._formatters;
  }

  _exportAccounts = () => {
    const headers = [
      i18n.getMessage('Account'),
      i18n.getMessage('Account number'),
      i18n.getMessage('Year-to-date consumption'),
      i18n.getMessage('Currency')
    ];
    const values = [
      CONTRACT.accountName,
      CONTRACT.accountNumber,
      CONTRACT.consumedToDate,
      CONTRACT.currency
    ];
    const csv = [headers, values]
      .map(row =>
        row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')
      )
      .join('\r\n');
    const objectUrl = URL.createObjectURL(
      new Blob([csv], {type: 'text/csv;charset=utf-8'})
    );
    const downloadLink = document.createElement('a');
    downloadLink.href = objectUrl;
    downloadLink.download = 'contract-accounts.csv';
    downloadLink.hidden = true;
    document.body.append(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    queueMicrotask(() => URL.revokeObjectURL(objectUrl));
    this._exportStatus = i18n.getMessage('Account data exported as CSV.');
  };

  _handleConsumptionTabChange = event => {
    this._activeConsumption = event.detail.id;
  };

  _handleContractTabChange = event => {
    this._activeContractTab = event.detail.id;
  };

  _handleProductSearch = event => {
    this._productSearch = event.currentTarget.value;
  };

  _handleProductPricingGroupChange = event => {
    this._productPricingGroup = event.currentTarget.value;
  };

  _handleProductMeterTypeChange = event => {
    this._productMeterType = event.currentTarget.value;
  };

  _handleProductSortChange = event => {
    this._productSort = event.currentTarget.value;
  };

  _renderConsumptionView({forecast, formatters}) {
    const percentage = forecast
      ? CONTRACT.forecastPercent
      : CONTRACT.consumptionPercent;
    const amount = forecast
      ? CONTRACT.forecastSpend
      : CONTRACT.consumedToDate;
    const remaining = forecast
      ? CONTRACT.forecastRemaining
      : CONTRACT.remainingSpend;
    const percentLabel = formatters.percent.format(percentage / 100);
    const amountLabel = formatters.money.format(amount);
    const remainingLabel = formatters.money.format(remaining);

    return html`
      <div class="grid grid-cols-1 items-center gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(10rem,0.7fr)]">
        <div class="min-w-0">
          <div
            class="relative mx-auto w-full max-w-xl"
            role="meter"
            aria-label=${forecast
              ? i18n.getMessage('Forecast consumption')
              : i18n.getMessage('Year-to-date contract consumption')}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow=${percentage}
            aria-valuetext=${percentLabel}
          >
            <svg
              class="meter-chart"
              viewBox="0 0 360 200"
              aria-hidden="true"
              focusable="false"
            >
              <path
                class="meter-track text-base-300"
                d="M 28 176 A 152 152 0 0 1 332 176"
                pathLength="100"
                fill="none"
                stroke-width="26"
              ></path>
              <path
                class="meter-value text-info"
                d="M 28 176 A 152 152 0 0 1 332 176"
                pathLength="100"
                stroke-dasharray="${percentage} 100"
                fill="none"
                stroke-width="26"
              ></path>
            </svg>
            <div class="meter-center px-2 pb-1">
              <p class="break-words text-2xl font-semibold text-text-primary sm:text-3xl">
                ${amountLabel}
              </p>
              <p class="text-xs text-text-secondary">
                ${forecast
                  ? i18n.getMessage('Projected by year end')
                  : i18n.getMessage('Consumed to date')}
              </p>
            </div>
          </div>
        </div>

        <dl class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <div>
            <dt class="text-sm text-text-secondary">
              ${forecast
                ? i18n.getMessage('Forecast consumption')
                : i18n.getMessage('Consumption')}
            </dt>
            <dd class="text-xl font-semibold text-text-primary">
              ${percentLabel}
            </dd>
          </div>
          <div>
            <dt class="text-sm text-text-secondary">
              ${forecast
                ? i18n.getMessage('Remaining commitment')
                : i18n.getMessage('Remaining spend')}
            </dt>
            <dd class="break-words text-xl font-semibold text-text-primary">
              ${remainingLabel}
            </dd>
          </div>
          <div>
            <dt class="text-sm text-text-secondary">
              ${i18n.getMessage('Projected overages')}
            </dt>
            <dd class="text-xl font-semibold text-text-primary">
              ${formatters.money.format(CONTRACT.projectedOverages)}
            </dd>
          </div>
        </dl>
      </div>
    `;
  }

  _renderOverview(formatters, periodLabel) {
    const accountHref = `${this.loaderData?.basePath ?? ''}/accounts`;
    const consumptionPercent = formatters.percent.format(
      CONTRACT.consumptionPercent / 100
    );
    const forecastPercent = formatters.percent.format(
      CONTRACT.forecastPercent / 100
    );

    return html`
      <div class="mx-auto w-full max-w-7xl space-y-4 sm:space-y-5">
        <section
          class="aiux-card contract-panel bg-base-100 shadow-sm"
          aria-labelledby="recommendations-heading"
        >
          <div class="aiux-card-body grid grid-cols-1 gap-4 p-4 sm:p-5 md:grid-cols-2">
            <div class="min-w-0">
              <h2
                id="recommendations-heading"
                class="aiux-card-title text-base font-semibold text-text-primary"
              >
                ${i18n.getMessage('Recommendations')}
              </h2>
              <div class="mt-3 flex flex-wrap items-start gap-3">
                <span class="aiux-badge aiux-badge-info aiux-badge-soft">
                  ${i18n.getMessage('Under-utilization')}
                </span>
                <p class="min-w-0 flex-1 break-words text-sm text-text-primary">
                  ${i18n.getMessage(
                    'Browse the product catalog and subscribe to more licenses.'
                  )}
                </p>
              </div>
            </div>
            <div class="border-base-300 md:border-s md:ps-5">
              <h2 class="text-sm font-semibold text-text-primary">
                ${i18n.getMessage('Need help?')}
              </h2>
              <a
                class="support-link aiux-link aiux-link-primary mt-2 inline-flex items-center underline"
                href="mailto:contract-support@example.test"
              >
                ${i18n.getMessage('Email Support')}
              </a>
            </div>
          </div>
        </section>

        <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div class="grid grid-cols-1 gap-4">
            <section
              class="aiux-card contract-panel bg-base-100 shadow-sm"
              aria-labelledby="contract-heading"
            >
              <div class="aiux-card-body p-4 sm:p-5">
                <h2
                  id="contract-heading"
                  class="aiux-card-title text-base font-semibold text-text-primary"
                >
                  ${i18n.getMessage('Contract')}
                </h2>
                <dl
                  class="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-x-3 gap-y-3 text-sm"
                >
                  <dt class="break-words text-text-secondary">
                    ${i18n.getMessage('Contract number')}
                  </dt>
                  <dd class="break-words font-medium text-text-primary">
                    ${CONTRACT.number}
                  </dd>

                  <dt class="break-words text-text-secondary">
                    ${i18n.getMessage('Account')}
                  </dt>
                  <dd class="break-words font-medium text-text-primary">
                    <a
                      class="account-link aiux-link aiux-link-primary underline"
                      href=${accountHref}
                    >
                      ${CONTRACT.accountName}
                    </a>
                  </dd>

                  <dt class="break-words text-text-secondary">
                    ${i18n.getMessage('Term')}
                  </dt>
                  <dd class="break-words font-medium text-text-primary">
                    ${i18n.getMessage('{0} years', [
                      String(CONTRACT.termYears)
                    ])}
                  </dd>

                  <dt class="break-words text-text-secondary">
                    ${i18n.getMessage('Current year commitment ({0})', [
                      periodLabel
                    ])}
                  </dt>
                  <dd class="break-words font-medium text-text-primary">
                    ${formatters.money.format(
                      CONTRACT.currentYearCommitment
                    )}
                  </dd>

                  <dt class="break-words text-text-secondary">
                    ${i18n.getMessage('Total commitment')}
                  </dt>
                  <dd class="break-words font-medium text-text-primary">
                    ${formatters.money.format(CONTRACT.totalCommitment)}
                  </dd>

                  <dt class="break-words text-text-secondary">
                    ${i18n.getMessage('Currency')}
                  </dt>
                  <dd class="break-words font-medium text-text-primary">
                    ${CONTRACT.currency}
                  </dd>
                </dl>
              </div>
            </section>

            <section
              class="aiux-card contract-panel bg-base-100 shadow-sm"
              aria-labelledby="forecast-heading"
            >
              <div class="aiux-card-body p-4 sm:p-5">
                <div
                  class="flex flex-wrap items-center justify-between gap-3"
                >
                  <h2
                    id="forecast-heading"
                    class="aiux-card-title text-base font-semibold text-text-primary"
                  >
                    ${i18n.getMessage('Forecast status')}
                  </h2>
                  <span class="aiux-badge aiux-badge-info aiux-badge-soft">
                    ${i18n.getMessage('Under-utilization')}
                  </span>
                </div>
                <div class="mt-3 rounded-lg border border-base-300 p-4">
                  <p class="text-sm text-text-secondary">
                    ${i18n.getMessage('Projected consumption by year end')}
                  </p>
                  <p
                    class="mt-1 break-words text-3xl font-semibold text-text-primary"
                  >
                    ${forecastPercent}
                  </p>
                </div>
              </div>
            </section>
          </div>

          <section
            class="aiux-card contract-panel bg-base-100 shadow-sm lg:col-span-2"
            aria-labelledby="consumption-heading"
          >
            <div class="aiux-card-body min-w-0 p-4 sm:p-5">
              <div
                class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between"
              >
                <h2
                  id="consumption-heading"
                  class="aiux-card-title text-base font-semibold text-text-primary"
                >
                  ${i18n.getMessage('Contract year-to-date consumption')}
                </h2>
                <p class="break-words text-sm text-text-secondary sm:text-end">
                  ${periodLabel}
                </p>
              </div>
              <aiux-tab-group
                class="mt-2"
                size="md"
                tablist-label=${i18n.getMessage('Consumption views')}
                default-active-tab="consumption"
                .tabs=${[
                  {
                    id: 'consumption',
                    label: i18n.getMessage('Consumption to date')
                  },
                  {
                    id: 'forecast',
                    label: i18n.getMessage('Forecast')
                  }
                ]}
                @aiux-tab-group:tab-change=${this
                  ._handleConsumptionTabChange}
              ></aiux-tab-group>
              ${this._renderConsumptionView({
                forecast: this._activeConsumption === 'forecast',
                formatters
              })}
            </div>
          </section>
        </div>

        <section
          class="aiux-card contract-panel bg-base-100 shadow-sm"
          aria-labelledby="accounts-heading"
        >
          <div class="aiux-card-body min-w-0 p-4 sm:p-5">
            <div
              class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <h2
                id="accounts-heading"
                class="aiux-card-title text-base font-semibold text-text-primary"
              >
                ${i18n.getMessage('Accounts')}
              </h2>
              <div
                class="flex flex-wrap items-center gap-3 sm:justify-end"
              >
                <span class="text-sm font-medium text-text-primary">
                  ${i18n.getMessage('1 account')}
                </span>
                <button
                  class="export-button aiux-btn aiux-btn-outline aiux-btn-sm"
                  type="button"
                  aria-label=${i18n.getMessage('Export account data as CSV')}
                  @click=${this._exportAccounts}
                >
                  ${i18n.getMessage('Export CSV')}
                </button>
              </div>
            </div>
            <div class="mt-3 overflow-x-auto">
              <table class="account-table aiux-table aiux-table-sm w-full">
                <caption class="sr-only">
                  ${i18n.getMessage(
                    'Contract accounts and year-to-date consumption'
                  )}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">${i18n.getMessage('Account')}</th>
                    <th scope="col">${i18n.getMessage('Account number')}</th>
                    <th scope="col">
                      ${i18n.getMessage('Contract YTD consumption')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="break-words font-medium text-text-primary">
                      <a
                        class="account-link aiux-link aiux-link-primary underline"
                        href=${accountHref}
                      >
                        ${CONTRACT.accountName}
                      </a>
                    </td>
                    <td class="whitespace-nowrap text-sm text-text-secondary">
                      ${CONTRACT.accountNumber}
                    </td>
                    <td class="min-w-64">
                      <div class="flex min-w-0 items-center gap-3">
                        <progress
                          class="account-progress aiux-progress aiux-progress-info flex-1"
                          max="100"
                          value=${CONTRACT.consumptionPercent}
                          aria-label=${i18n.getMessage(
                            'Year-to-date consumption for {0}',
                            [CONTRACT.accountName]
                          )}
                          aria-valuetext=${consumptionPercent}
                        ></progress>
                        <span class="whitespace-nowrap text-sm text-text-primary">
                          ${formatters.money.format(CONTRACT.consumedToDate)}
                        </span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="mt-2 text-sm text-text-secondary" role="status" aria-live="polite">
              ${this._exportStatus}
            </p>
          </div>
        </section>
      </div>
    `;
  }

  _renderProducts(formatters) {
    const locale = formatters.locale;
    const query = this._productSearch.trim().normalize('NFC').toLocaleLowerCase(locale);
    const sortDirection = this._productSort === 'name-desc' ? -1 : 1;
    const products = PRODUCTS.filter(product => {
      const matchesQuery =
        !query ||
        [product.name, product.code].some(value =>
          value.normalize('NFC').toLocaleLowerCase(locale).includes(query)
        );
      const matchesPricingGroup =
        this._productPricingGroup === 'all' ||
        product.pricingGroup === this._productPricingGroup;
      const matchesMeterType =
        this._productMeterType === 'all' ||
        product.meterType === this._productMeterType;

      return matchesQuery && matchesPricingGroup && matchesMeterType;
    }).sort(
      (left, right) =>
        sortDirection *
        formatters.productCollator.compare(left.name, right.name)
    );
    const productCount =
      products.length === 1
        ? i18n.getMessage('1 product')
        : i18n.getMessage('{0} products', [String(products.length)]);

    return html`
      <div class="mx-auto w-full max-w-7xl space-y-4 sm:space-y-5">
        <section
          class="aiux-card contract-panel bg-base-100 shadow-sm"
          aria-label=${i18n.getMessage('Product catalog')}
        >
          <div class="aiux-card-body min-w-0 p-4 sm:p-5">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label class="min-w-0 sm:col-span-2 lg:col-span-4">
                <span class="sr-only">
                  ${i18n.getMessage('Search catalog by product name or code')}
                </span>
                <input
                  class="product-control aiux-input w-full"
                  type="search"
                  placeholder=${i18n.getMessage(
                    'Search catalog by product name or code'
                  )}
                  .value=${this._productSearch}
                  @input=${this._handleProductSearch}
                />
              </label>

              <label class="flex min-w-0 flex-col gap-1">
                <span class="text-sm text-text-secondary">
                  ${i18n.getMessage('Pricing group')}
                </span>
                <select
                  class="product-control aiux-select"
                  .value=${this._productPricingGroup}
                  @change=${this._handleProductPricingGroupChange}
                >
                  <option value="all">
                    ${i18n.getMessage('All pricing groups')}
                  </option>
                  <option value="Cloud Infrastructure">
                    ${i18n.getMessage('Cloud Infrastructure')}
                  </option>
                </select>
              </label>

              <label class="flex min-w-0 flex-col gap-1">
                <span class="text-sm text-text-secondary">
                  ${i18n.getMessage('Meter type')}
                </span>
                <select
                  class="product-control aiux-select"
                  .value=${this._productMeterType}
                  @change=${this._handleProductMeterTypeChange}
                >
                  <option value="all">
                    ${i18n.getMessage('All meter types')}
                  </option>
                  <option value="-">${i18n.getMessage('Not applicable')}</option>
                </select>
              </label>

              <label class="flex min-w-0 flex-col gap-1 sm:col-start-2 lg:col-start-4">
                <span class="text-sm text-text-secondary">
                  ${i18n.getMessage('Sort by name')}
                </span>
                <select
                  class="product-control aiux-select"
                  .value=${this._productSort}
                  @change=${this._handleProductSortChange}
                >
                  <option value="name-asc">
                    ${i18n.getMessage('Name (A to Z)')}
                  </option>
                  <option value="name-desc">
                    ${i18n.getMessage('Name (Z to A)')}
                  </option>
                </select>
              </label>
            </div>
          </div>
        </section>

        <section
          class="aiux-card contract-panel bg-base-100 shadow-sm"
          aria-labelledby="products-heading"
        >
          <div class="aiux-card-body min-w-0 p-4 sm:p-5">
            <div class="mb-4 flex flex-wrap items-baseline gap-3">
              <h2
                id="products-heading"
                class="aiux-card-title text-lg font-semibold text-text-primary"
              >
                ${i18n.getMessage('All Products')}
              </h2>
              <p class="text-sm text-text-secondary" role="status" aria-live="polite">
                ${productCount}
              </p>
            </div>

            ${products.length
              ? html`
                  <ul class="space-y-3">
                    ${products.map(
                      product => html`
                        <li>
                          <article class="rounded-lg border border-base-300 p-4">
                            <h3 class="break-words text-lg font-semibold text-text-primary">
                              ${product.name}
                            </h3>
                            <dl class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                              <div class="min-w-0">
                                <dt class="text-sm text-text-secondary">
                                  ${i18n.getMessage('Product code')}
                                </dt>
                                <dd class="break-words font-medium text-text-primary">
                                  ${product.code}
                                </dd>
                              </div>
                              <div class="min-w-0">
                                <dt class="text-sm text-text-secondary">
                                  ${i18n.getMessage('Pricing group')}
                                </dt>
                                <dd class="break-words font-medium text-text-primary">
                                  ${product.pricingGroup}
                                </dd>
                              </div>
                              <div class="min-w-0">
                                <dt class="text-sm text-text-secondary">
                                  ${i18n.getMessage('Meter type')}
                                </dt>
                                <dd class="break-words font-medium text-text-primary">
                                  ${product.meterType}
                                </dd>
                              </div>
                              <div class="min-w-0">
                                <dt class="text-sm text-text-secondary">
                                  ${i18n.getMessage('Unit price (month)')}
                                </dt>
                                <dd class="break-words font-medium text-text-primary">
                                  ${formatters.productMoney.format(product.unitPrice)}
                                </dd>
                              </div>
                            </dl>
                          </article>
                        </li>
                      `
                    )}
                  </ul>
                `
              : html`
                  <div role="status">
                    <aiux-empty-state-content
                      icon="search-outline"
                      .headingText=${i18n.getMessage('No products found')}
                      .bodyText=${i18n.getMessage(
                        'Try changing your search or filters.'
                      )}
                    ></aiux-empty-state-content>
                  </div>
                `}
          </div>
        </section>
      </div>
    `;
  }

  _renderHistory() {
    return html`
      <div class="mx-auto w-full max-w-7xl">
        <section
          class="aiux-card contract-panel bg-base-100 shadow-sm"
          aria-labelledby="history-details-heading"
        >
          <div class="aiux-card-body p-4 sm:p-6">
            <h2
              id="history-details-heading"
              class="aiux-card-title text-xl font-semibold text-text-primary"
            >
              ${i18n.getMessage('Contract Details')}
            </h2>
            <dl class="mt-4 grid grid-cols-1 gap-x-4 gap-y-3 text-base sm:grid-cols-[minmax(10rem,1fr)_minmax(0,3fr)]">
              <dt class="text-text-secondary">
                ${i18n.getMessage('Contract #')}
              </dt>
              <dd class="break-words font-medium text-text-primary">
                ${CONTRACT.number}
              </dd>
              <dt class="text-text-secondary">
                ${i18n.getMessage('Account')}
              </dt>
              <dd class="break-words font-medium text-text-primary">
                ${CONTRACT.accountName}
              </dd>
            </dl>
          </div>
        </section>
      </div>
    `;
  }

  render() {
    const formatters = this._getFormatters();
    const periodLabel = formatters.dateRange.formatRange(
      new Date(CONTRACT.periodStart),
      new Date(CONTRACT.periodEnd)
    );
    const updatedLabel = formatters.updated.format(
      new Date(CONTRACT.updatedAt)
    );

    return html`
      <div class="mx-auto w-full max-w-7xl px-3 py-4 sm:px-5 sm:py-6 lg:px-8">
        <header
          class="mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between"
        >
          <div class="min-w-0">
            <p class="mb-1">
              <span class="aiux-badge aiux-badge-ghost aiux-badge-sm">
                ${i18n.getMessage('Demo data')}
              </span>
            </p>
            <h1
              class="break-words text-2xl font-bold tracking-tight text-text-primary sm:text-3xl"
            >
              ${i18n.getMessage('Contract {0} ({1})', [
                CONTRACT.number,
                CONTRACT.accountName
              ])}
            </h1>
          </div>
          <p class="break-words text-sm text-text-secondary sm:text-end">
            ${i18n.getMessage('Updated {0}', [updatedLabel])}
          </p>
        </header>

        <aiux-tab-group
          size="lg"
          variant="bordered"
          tablist-label=${i18n.getMessage('Contract sections')}
          .activeTab=${this._activeContractTab}
          .tabs=${[
            {
              id: 'overview',
              label: i18n.getMessage('Overview')
            },
            {id: 'products', label: i18n.getMessage('Products')},
            {id: 'history', label: i18n.getMessage('History')},
            {id: 'reports', label: i18n.getMessage('Reports'), disabled: true}
          ]}
          @aiux-tab-group:tab-change=${this._handleContractTabChange}
        ></aiux-tab-group>
        ${this._activeContractTab === 'overview'
          ? this._renderOverview(formatters, periodLabel)
          : this._activeContractTab === 'products'
            ? this._renderProducts(formatters)
            : this._activeContractTab === 'history'
              ? this._renderHistory()
              : nothing}
      </div>
    `;
  }
}
