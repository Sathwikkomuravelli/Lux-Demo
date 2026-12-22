import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    'aiux-color-swatch|demo-app': {
                        table: 'sys_aix_color_swatch'
                        id: '4f55bd1201ca0fcd6ae2f8146acd5678'
                    }
                    'aiux-dependency|mock-contract-data.js': {
                        table: 'sys_aix_dependency'
                        id: '834322cd0b929c546b2b16a652ceba81'
                    }
                    'aiux-experience-page-rel|x-2355733-demo-app-demo-app-accounts-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: 'ff3e1ad906c42133c63096c9df185252'
                    }
                    'aiux-experience-page-rel|x-2355733-demo-app-demo-app-contracts-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: 'e837b6d14b8c778b85bddadcdae9e289'
                    }
                    'aiux-experience-page-rel|x-2355733-demo-app-demo-app-home-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: 'cb3f5b86fd51a6dceaed506c72c8c749'
                    }
                    'aiux-experience-page-rel|x-2355733-demo-app-demo-app-incidents-page': {
                        table: 'sys_aix_experience_page_rel'
                        id: 'd74fedd58c9077d453d96658f67437e2'
                    }
                    'aiux-experience-prop|appHeadCss': {
                        table: 'sys_aix_experience_properties'
                        id: 'f8277b07ff7b7a1c6c36b463a632a845'
                    }
                    'aiux-experience-prop|appPlatform': {
                        table: 'sys_aix_experience_properties'
                        id: 'b884ca4e8719c0687363178d6a83659a'
                    }
                    'aiux-experience-prop|appTailwindCss': {
                        table: 'sys_aix_experience_properties'
                        id: 'f7df709c8ee031625830167db3dcc118'
                    }
                    'aiux-experience|demo-app': {
                        table: 'sys_aix_experience'
                        id: '78089687c563d4aaf959b8f7a9336eae'
                    }
                    'aiux-layout-widget|lifecycle': {
                        table: 'sys_aix_widget'
                        id: '69fe9efaf11b5e691254651b82c6e027'
                    }
                    'aiux-m2m-widget-dep|x-2355733-demo-app-demo-app-accounts-page|mock-contract-data.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: '8f550b39c16440b24a92715080990129'
                    }
                    'aiux-m2m-widget-dep|x-2355733-demo-app-demo-app-contracts-page|mock-contract-data.js': {
                        table: 'sys_aix_m2m_widget_dependency'
                        id: 'a90ff581caa2531ae54aada5440a62ca'
                    }
                    'aiux-page-widget|x-2355733-demo-app-demo-app-accounts-page': {
                        table: 'sys_aix_widget'
                        id: 'd7be7b6508e639c8aaf118474d20dda4'
                    }
                    'aiux-page-widget|x-2355733-demo-app-demo-app-contracts-page': {
                        table: 'sys_aix_widget'
                        id: '1734b7a1df6ca729880c845657f75562'
                    }
                    'aiux-page-widget|x-2355733-demo-app-demo-app-home-page': {
                        table: 'sys_aix_widget'
                        id: 'b0fe46aa85056d92dbc7a472d29d1bed'
                    }
                    'aiux-page-widget|x-2355733-demo-app-demo-app-incidents-page': {
                        table: 'sys_aix_widget'
                        id: 'dfbc6883fd9d2f1753300058dbc3be2a'
                    }
                    'aiux-page|x-2355733-demo-app-demo-app-accounts-page': {
                        table: 'sys_aix_page'
                        id: '6da44f6bbec96070e571022e773c11b2'
                    }
                    'aiux-page|x-2355733-demo-app-demo-app-contracts-page': {
                        table: 'sys_aix_page'
                        id: '69a1b996dc86003c18c9691b6c4a95a4'
                    }
                    'aiux-page|x-2355733-demo-app-demo-app-home-page': {
                        table: 'sys_aix_page'
                        id: '3d1ebbcd1ad8a8c81eccf26bc02d0f1c'
                    }
                    'aiux-page|x-2355733-demo-app-demo-app-incidents-page': {
                        table: 'sys_aix_page'
                        id: '6e832a3c72ec8ac922a68f12cbd1310b'
                    }
                    'aiux-project|x-2355733-demo-app-demo-app': {
                        table: 'sys_aix_project'
                        id: 'ff6fea367493b26c8a1d8be10fd5f12d'
                    }
                    'aiux-theme|demo-app': {
                        table: 'sys_aix_theme'
                        id: 'c265a451718d774a3609a794a4ff0f38'
                    }
                    'aiux-widget|x-2355733-demo-app-demo-app-hello-world': {
                        table: 'sys_aix_widget'
                        id: 'de568fa452ee8cb644603ed005d0240a'
                    }
                    bom_json: {
                        table: 'sys_module'
                        id: 'fe882943871f45388ea01c09bfbf526c'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '4a63b075906d48439345332802a7bad0'
                    }
                    'sys-analytics-app|demo-app': {
                        table: 'sys_analytics_app'
                        id: '4c1fd99fecf667b5f6df83e9dcb14537'
                    }
                }
                composite: [
                    {
                        table: 'sn_glider_source_artifact'
                        id: '9bb8911c800c4f51a16d64b308f068f7'
                        deleted: false
                        key: {
                            name: 'aiux-source ff6fea367493b26c8a1d8be10fd5f12d'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'be1279448652499db773e85211865191'
                        deleted: false
                        key: {
                            application_file: 'ff6fea367493b26c8a1d8be10fd5f12d'
                            source_artifact: '9bb8911c800c4f51a16d64b308f068f7'
                        }
                    },
                ]
            }
        }
    }
}
