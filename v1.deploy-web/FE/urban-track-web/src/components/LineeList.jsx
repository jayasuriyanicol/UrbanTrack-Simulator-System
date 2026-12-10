import { Text } from '@mantine/core';
import { useLines } from '../context/LinesContext';
import { useTranslation } from 'react-i18next';

const LineeList = () => {
    const { t } = useTranslation();
    const { lines, loadingLines, selectedLineId, changeSelectedLine } = useLines();

    if (loadingLines) {
        return <p>{t('loading_lines')}</p>;
    }

    if (Array.isArray(lines) && lines.length === 0) {
        return <Text c="dimmed" size="sm" ta="center" mt="xl">{t('no_lines')}</Text>;
    }

    return (
        <div className="urbantrack-line-list">
            <style>{`
                .urbantrack-line-list {
                    display: grid;
                    gap: 9px;
                    padding: 2px 2px 10px;
                }
                .urbantrack-line-card {
                    width: 100%;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 13px 12px;
                    border: 1px solid #e2e8f0;
                    border-radius: 12px;
                    background: #ffffff;
                    color: #0f2742;
                    text-align: left;
                    cursor: pointer;
                    transition: border-color 160ms ease, background 160ms ease, box-shadow 160ms ease, transform 160ms ease;
                }
                .urbantrack-line-card:hover {
                    border-color: #9bb9d8;
                    background: #f8fbff;
                    box-shadow: 0 3px 12px rgba(0, 51, 102, 0.08);
                    transform: translateY(-1px);
                }
                .urbantrack-line-card:focus-visible {
                    outline: 2px solid #2588d9;
                    outline-offset: 2px;
                }
                .urbantrack-line-card[data-active="true"] {
                    border-color: #2588d9;
                    background: #eff7ff;
                    box-shadow: inset 3px 0 #2588d9;
                }
                .urbantrack-line-name {
                    display: -webkit-box;
                    overflow: hidden;
                    -webkit-box-orient: vertical;
                    -webkit-line-clamp: 2;
                    color: #17324f;
                    font-size: 13px;
                    font-weight: 600;
                    line-height: 1.4;
                }
                .urbantrack-line-code {
                    display: inline-flex;
                    align-items: center;
                    padding: 3px 7px;
                    border: 1px solid #dbe7f3;
                    border-radius: 6px;
                    background: #f4f8fc;
                    color: #54708e;
                    font: 600 10px/1.2 Arial, sans-serif;
                    letter-spacing: .35px;
                }
            `}</style>
            {lines.map(line => {
                const active = selectedLineId === line.idLinea;
                return (
                    <button
                        key={line.idLinea}
                        type="button"
                        className="urbantrack-line-card"
                        data-active={active}
                        aria-pressed={active}
                        onClick={() => changeSelectedLine(line)}
                    >
                        <span
                            aria-hidden="true"
                            style={{
                                width: 34,
                                height: 34,
                                flex: '0 0 34px',
                                display: 'grid',
                                placeItems: 'center',
                                borderRadius: 9,
                                backgroundColor: active ? '#dceeff' : '#f2f6fa',
                                color: active ? '#176eb5' : '#7188a0'
                            }}
                        >
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="6" cy="18" r="2.2" />
                                <circle cx="18" cy="6" r="2.2" />
                                <path d="M8 18h3a3 3 0 0 0 3-3v-3a3 3 0 0 1 3-3" />
                            </svg>
                        </span>
                        <span style={{ display: 'grid', gap: 6, minWidth: 0, flex: 1 }}>
                            <span className="urbantrack-line-name">{line.nomeLinea}</span>
                            <span className="urbantrack-line-code">
                                {t('line_code')}: {line.codiceLinea}
                            </span>
                        </span>
                        <svg
                            aria-hidden="true"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{ flex: '0 0 auto', color: active ? '#176eb5' : '#a0adbb' }}
                        >
                            <path d="m9 18 6-6-6-6" />
                        </svg>
                    </button>
                );
            })}
        </div>
    );
};

export default LineeList;
