import {html, css, isServer} from 'lit';
import {customElement, state} from 'lit/decorators.js';
import {
  AIUXElement,
  decorators
} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';
import '@servicenow/aiux-components-tabs';
import {setDocumentTitle} from '../../utils/document-title.js';
import {
  ACCOUNT_DATA,
  CONTRACT,
  PRODUCTS,
  SUBSCRIPTIONS
} from '../../utils/mock-contract-data.js';

const {global, title} = decorators;

@customElement('x-2355733-demo-app-demo-app-accounts-page')
@title('Account')
@global(false)
export default class AccountsPage extends AIUXElement {
  static styles = css`
    :host {
      display: block;
      min-height: 100%;
      container-type: inline-size;
    }

    .account-progress {
      min-width: 6rem;
      width: 100%;
      height: 0.75rem;
    }

    .account-link:focus-visible,
    .export-button:focus-visible {
      outline: 2px solid currentColor;
      outline-offset: 2px;
    }

    @media (any-pointer: coarse) {
      .account-link,
      .export-button {
        min-width: 48px;
        min-height: 48px;
      }
    }

    @media (forced-colors: active) {
      .account-panel {
        border-color: ButtonBorder;
        background-color: Canvas;
        color: CanvasText;
      }

      .instance-table th {
        border: 1px solid ButtonBorder;
        background-color: ButtonFace;
        color: ButtonText;
      }

      .instance-table td {
        border: 1px solid ButtonBorder;
        background-color: Canvas;
        color: CanvasText;
      }

      .account-progress {
        border: 1px solid ButtonBorder;
        accent-color: Highlight;
      }

      .account-link {
        color: LinkText;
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
    }
  `;

  @state() _activeTab = 'overview';
  @state() _exportStatus = '';

  _formatters = null;

  static async loader(ctx) {
    return {basePath: ctx.basePath};
  }

  firstUpdated() {
    setDocumentTitle(i18n.getMessage('Account'));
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
      number: new Intl.NumberFormat(locale),
      percent: new Intl.NumberFormat(locale, {
        style: 'percent',
        maximumFractionDigits: 1
      }),
      dateRange: new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeZone: 'UTC'
      }),
      updated: new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC',
        timeZoneName: 'short'
      })
    };

    return this._formatters;
  }

  _handleTabChange = event => {
    this._activeTab = event.detail.id;
  };

  _exportInstances = () => {
    const headers = [
      i18n.getMessage('Instance'),
      i18n.getMessage('Assist usage'),
      i18n.getMessage('Contract YTD consumption')
    ];
    const values = ACCOUNT_DATA.instances.map(instance => [
      instance.name,
      instance.assistUsage,
      instance.consumption
    ]);
    const csv = [headers, ...values]
      .map(row =>
        row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')
      )
      .join('\r\n');
    const objectUrl = URL.createObjectURL(
      new Blob([csv], {type: 'text/csv;charset=utf-8'})
    );
    const downloadLink = document.createElement('a');
    downloadLink.href = objectUrl;
    downloadLink.download = 'account-instance-consumption.csv';
    downloadLink.hidden = true;
    document.body.append(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    queueMicrotask(() => URL.revokeObjectURL(objectUrl));
    this._exportStatus = i18n.getMessage('Instance data exported as CSV.');
  };

  _renderOverview(formatters) {
    const periodLabel = formatters.dateRange.formatRange(
      new Date(CONTRACT.periodStart),
      new Date(CONTRACT.periodEnd)
    );
    const maxConsumption = Math.max(
      ...ACCOUNT_DATA.instances.map(instance => instance.consumption)
    );
    const instanceCount =
      ACCOUNT_DATA.instances.length === 1
        ? i18n.getMessage('{0} instance', [
            formatters.number.format(ACCOUNT_DATA.instances.length)
          ])
        : i18n.getMessage('{0} instances', [
            formatters.number.format(ACCOUNT_DATA.instances.length)
          ]);

    return html`
      <div class="mx-auto w-full max-w-7xl space-y-4 sm:space-y-5">
        <div class="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <section
            class="aiux-card aiux-card-border account-panel bg-base-100 shadow-sm"
            aria-labelledby="account-details-heading"
          >
            <div class="aiux-card-body p-4 sm:p-5">
              <h2
                id="account-details-heading"
                class="aiux-card-title text-lg font-semibold text-text-primary"
              >
                ${i18n.getMessage('Account Details')}
              </h2>
              <dl class="mt-2 grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-x-3 gap-y-3 text-sm">
                <dt class="text-text-secondary">
                  ${i18n.getMessage('Account #')}
                </dt>
                <dd class="break-words font-medium text-text-primary">
                  ${CONTRACT.accountNumber}
                </dd>
                <dt class="text-text-secondary">
                  ${i18n.getMessage('Account Name')}
                </dt>
                <dd class="break-words font-medium text-text-primary">
                  ${CONTRACT.accountName}
                </dd>
                <dt class="text-text-secondary">
                  ${i18n.getMessage('Contract Year')}
                </dt>
                <dd class="break-words font-medium text-text-primary">
                  ${i18n.getMessage('Year {0} of {1}', [
                    String(ACCOUNT_DATA.contractYear),
                    String(CONTRACT.termYears)
                  ])}
                  <br />
                  ${periodLabel}
                </dd>
              </dl>
            </div>
          </section>

          <section
            class="aiux-card aiux-card-border account-panel bg-base-100 shadow-sm"
            aria-labelledby="consumption-heading"
          >
            <div class="aiux-card-body flex min-h-48 flex-col p-4 sm:p-5">
              <h2
                id="consumption-heading"
                class="aiux-card-title text-lg font-semibold text-text-primary"
              >
                ${i18n.getMessage('Contract YTD Consumption')}
              </h2>
              <p class="mt-4 break-words text-4xl font-medium text-text-primary">
                ${formatters.money.format(CONTRACT.consumedToDate)}
              </p>
              <p class="text-sm text-text-secondary">
                ${i18n.getMessage('Consumed')}
              </p>
              <p class="mt-auto pt-4 text-end text-sm text-text-secondary">
                ${i18n.getMessage('Projected Consumption (EoY) {0}', [
                  formatters.money.format(CONTRACT.forecastSpend)
                ])}
              </p>
            </div>
          </section>

          <section
            class="aiux-card aiux-card-border account-panel bg-base-100 shadow-sm"
            aria-labelledby="assists-heading"
          >
            <div class="aiux-card-body flex min-h-48 flex-col p-4 sm:p-5">
              <h2
                id="assists-heading"
                class="aiux-card-title text-lg font-semibold text-text-primary"
              >
                ${i18n.getMessage('Assists')}
              </h2>
              <p class="mt-4 break-words text-4xl font-medium text-text-primary">
                ${formatters.number.format(ACCOUNT_DATA.assistsUsed)}
              </p>
              <p class="text-sm text-text-secondary">
                ${i18n.getMessage('Assist used')}
              </p>
              <p class="mt-auto pt-4 text-end text-sm text-text-secondary">
                ${i18n.getMessage('Remaining Assists {0}', [
                  formatters.number.format(ACCOUNT_DATA.remainingAssists)
                ])}
              </p>
            </div>
          </section>
        </div>

        <section
          class="aiux-card aiux-card-border account-panel bg-base-100 shadow-sm"
          aria-labelledby="instances-heading"
        >
          <div class="aiux-card-body min-w-0 p-4 sm:p-5">
            <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2
                id="instances-heading"
                class="aiux-card-title text-lg font-semibold text-text-primary"
              >
                ${i18n.getMessage('Consumption by Instance')}
              </h2>
              <div class="flex flex-wrap items-center gap-3">
                <span class="text-sm font-medium text-text-primary">
                  ${instanceCount}
                </span>
                <button
                  class="export-button aiux-btn aiux-btn-outline aiux-btn-sm"
                  type="button"
                  @click=${this._exportInstances}
                >
                  ${i18n.getMessage('Export')}
                </button>
              </div>
            </div>
            <div class="overflow-x-auto">
              <table class="instance-table aiux-table aiux-table-sm w-full">
                <caption class="sr-only">
                  ${i18n.getMessage(
                    'Assist usage and year-to-date consumption by instance'
                  )}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">${i18n.getMessage('Instance')}</th>
                    <th scope="col">${i18n.getMessage('Assist Usage')}</th>
                    <th scope="col">
                      ${i18n.getMessage('Contract YTD Consumption')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  ${ACCOUNT_DATA.instances.map(instance => {
                    const percentage = formatters.percent.format(
                      instance.consumption / maxConsumption
                    );

                    return html`
                      <tr>
                        <td class="break-words font-medium text-text-primary">
                          ${instance.name}
                        </td>
                        <td class="text-sm text-text-primary">
                          ${formatters.number.format(instance.assistUsage)}
                        </td>
                        <td class="min-w-64">
                          <div class="flex min-w-0 items-center gap-3">
                            <progress
                              class="account-progress aiux-progress aiux-progress-info flex-1"
                              max=${maxConsumption}
                              value=${instance.consumption}
                              aria-label=${i18n.getMessage(
                                'Contract YTD consumption for {0}',
                                [instance.name]
                              )}
                              aria-valuetext=${percentage}
                            ></progress>
                            <span class="whitespace-nowrap text-sm text-text-primary">
                              ${formatters.money.format(instance.consumption)}
                            </span>
                          </div>
                        </td>
                      </tr>
                    `;
                  })}
                </tbody>
              </table>
            </div>
            <p
              class="mt-2 text-sm text-text-secondary"
              role="status"
              aria-live="polite"
            >
              ${this._exportStatus}
            </p>
          </div>
        </section>
      </div>
    `;
  }

  _renderSubscriptions(formatters) {
    return html`
      <div class="mx-auto w-full max-w-7xl">
        <section
          class="aiux-card aiux-card-border account-panel bg-base-100 shadow-sm"
          aria-labelledby="subscriptions-heading"
        >
          <div class="aiux-card-body min-w-0 p-4 sm:p-5">
            <h2
              id="subscriptions-heading"
              class="aiux-card-title text-lg font-semibold text-text-primary"
            >
              ${i18n.getMessage('Manage Subscriptions')}
            </h2>
            <ul class="mt-4 space-y-3">
              ${SUBSCRIPTIONS.map(subscription => {
                const {product} = subscription;

                return html`
                  <li class="rounded-lg border border-base-300 p-4">
                    <div class="flex flex-wrap items-start justify-between gap-3">
                      <div class="min-w-0">
                        <h3 class="break-words font-semibold text-text-primary">
                          ${product.name}
                        </h3>
                        <p class="mt-1 text-sm text-text-secondary">
                          ${i18n.getMessage('Product code: {0}', [product.code])}
                        </p>
                      </div>
                      <span class="aiux-badge aiux-badge-success aiux-badge-soft">
                        ${i18n.getMessage('Active')}
                      </span>
                    </div>
                    <p class="mt-3 text-sm text-text-secondary">
                      ${i18n.getMessage('Unit price (month): {0}', [
                        formatters.productMoney.format(product.unitPrice)
                      ])}
                    </p>
                  </li>
                `;
              })}
            </ul>
          </div>
        </section>
      </div>
    `;
  }

  _renderAddProducts(formatters) {
    return html`
      <div class="mx-auto w-full max-w-7xl">
        <section
          class="aiux-card aiux-card-border account-panel bg-base-100 shadow-sm"
          aria-labelledby="available-products-heading"
        >
          <div class="aiux-card-body min-w-0 p-4 sm:p-5">
            <h2
              id="available-products-heading"
              class="aiux-card-title text-lg font-semibold text-text-primary"
            >
              ${i18n.getMessage('Product Catalog')}
            </h2>
            <ul class="mt-4 space-y-3">
              ${PRODUCTS.map(
                product => html`
                  <li class="rounded-lg border border-base-300 p-4">
                    <h3 class="break-words font-semibold text-text-primary">
                      ${product.name}
                    </h3>
                    <dl class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
                  </li>
                `
              )}
            </ul>
          </div>
        </section>
      </div>
    `;
  }

  render() {
    const formatters = this._getFormatters();
    const basePath = this.loaderData?.basePath ?? '';

    return html`
      <div class="mx-auto w-full max-w-7xl px-3 py-4 sm:px-5 sm:py-6 lg:px-8">
        <nav aria-label=${i18n.getMessage('Breadcrumb')} class="mb-3">
          <ol class="flex flex-wrap items-center gap-2 text-sm">
            <li>
              <a
                class="aiux-link aiux-link-neutral underline"
                href="${basePath}/contracts"
              >
                ${CONTRACT.number}
              </a>
            </li>
            <li aria-hidden="true">›</li>
            <li aria-current="page" class="font-medium text-text-primary">
              ${CONTRACT.accountName}
            </li>
          </ol>
        </nav>

        <header class="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div class="min-w-0">
            <p class="mb-1">
              <span class="aiux-badge aiux-badge-ghost aiux-badge-sm">
                ${i18n.getMessage('Demo data')}
              </span>
            </p>
            <h1 class="break-words text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
              ${CONTRACT.accountName}
            </h1>
          </div>
          <p class="break-words text-sm text-text-secondary">
            ${i18n.getMessage('Updated {0}', [
              formatters.updated.format(new Date(CONTRACT.updatedAt))
            ])}
          </p>
        </header>

        <aiux-tab-group
          size="lg"
          variant="bordered"
          tablist-label=${i18n.getMessage('Account sections')}
          .activeTab=${this._activeTab}
          .tabs=${[
            {id: 'overview', label: i18n.getMessage('Overview')},
            {
              id: 'subscriptions',
              label: i18n.getMessage('Manage Subscriptions')
            },
            {id: 'products', label: i18n.getMessage('Add Products')}
          ]}
          @aiux-tab-group:tab-change=${this._handleTabChange}
        ></aiux-tab-group>

        ${this._activeTab === 'overview'
          ? this._renderOverview(formatters)
          : this._activeTab === 'subscriptions'
            ? this._renderSubscriptions(formatters)
            : this._renderAddProducts(formatters)}
      </div>
    `;
  }
}
