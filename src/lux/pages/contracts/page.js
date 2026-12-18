import {html, css, isServer} from 'lit';
import {customElement, state} from 'lit/decorators.js';
import {
  AIUXElement,
  decorators
} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';
import '@servicenow/aiux-components-tabs';
import {setDocumentTitle} from '../../utils/document-title.js';

const {global, title} = decorators;

const CONTRACT = Object.freeze({
  number: 'CON-2048-ACM',
  accountName: 'Northstar Analytics',
  accountNumber: 'ACCT-100024',
  termYears: 3,
  currency: 'USD',
  currentYearCommitment: 1_200_000,
  totalCommitment: 3_600_000,
  consumedToDate: 528_240,
  consumptionPercent: 44.02,
  remainingSpend: 671_760,
  forecastPercent: 60,
  forecastSpend: 720_000,
  forecastRemaining: 480_000,
  projectedOverages: 0,
  periodStart: '2026-04-01T00:00:00Z',
  periodEnd: '2027-03-31T23:59:59Z',
  updatedAt: '2026-12-18T11:47:00Z'
});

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

    .export-button:focus-visible,
    .support-link:focus-visible {
      outline: 2px solid currentColor;
      outline-offset: 2px;
    }

    @media (any-pointer: coarse) {
      .export-button,
      .support-link {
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

  _formatters = null;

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
                    ${CONTRACT.accountName}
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
                      ${CONTRACT.accountName}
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
          default-active-tab="overview"
          .tabs=${[
            {
              id: 'overview',
              label: i18n.getMessage('Overview')
            },
            {id: 'products', label: i18n.getMessage('Products'), disabled: true},
            {id: 'history', label: i18n.getMessage('History'), disabled: true},
            {id: 'reports', label: i18n.getMessage('Reports'), disabled: true}
          ]}
        ></aiux-tab-group>
        ${this._renderOverview(formatters, periodLabel)}
      </div>
    `;
  }
}
