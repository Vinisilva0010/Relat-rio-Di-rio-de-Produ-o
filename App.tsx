
import React from 'react';
import { HashRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useReports } from './hooks/useReports';
import type { Report } from './types';
import { ReportForm } from './components/ReportForm';
import { HistoryView } from './components/HistoryView';

// --- SVG Logo Component ---
const ZanvexisLogo = () => (
    <svg width="150" height="40" viewBox="0 0 150 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <text x="0" y="28" fontFamily="Inter, sans-serif" fontSize="24" fontWeight="bold" fill="#06b6d4">
            ZANVEXIS
        </text>
    </svg>
);

// --- Layout Component ---
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <div className="min-h-screen flex flex-col bg-slate-900 text-slate-200">
            <header className="bg-slate-800/50 backdrop-blur-sm shadow-lg sticky top-0 z-10">
                <nav className="container mx-auto px-4 py-3 flex justify-between items-center">
                    <Link to="/" className="flex items-center">
                        <ZanvexisLogo />
                    </Link>
                    <div className="flex items-center gap-4">
                        <Link to="/new" className="text-slate-300 hover:text-cyan-400 transition-colors duration-200 font-medium">Novo Relatório</Link>
                        <Link to="/history" className="text-slate-300 hover:text-cyan-400 transition-colors duration-200 font-medium">Histórico</Link>
                    </div>
                </nav>
            </header>
            <main className="flex-grow container mx-auto p-4 md:p-8">
                {children}
            </main>
            <footer className="bg-slate-800 text-center p-4 mt-auto">
                <p className="text-slate-400 text-sm">Zanvexis - A Revolução das Automações</p>
            </footer>
        </div>
    );
};

// --- Page Components ---

const HomePage: React.FC = () => (
    <div className="text-center flex flex-col items-center justify-center h-full pt-16">
        <h1 className="text-4xl md:text-6xl font-bold text-slate-100 mb-4">
            Relatório Diário de Produção
        </h1>
        <p className="text-lg md:text-xl text-slate-400 mb-8 max-w-2xl">
            Uma ferramenta simples e rápida para registrar os dados de produção diários,
            calculando a eficiência e gerando relatórios de forma automática.
        </p>
        <Link to="/new">
            <button className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-4 px-10 text-lg rounded-full shadow-lg shadow-cyan-500/20 transform hover:scale-105 transition-all duration-300">
                Criar Relatório Diário
            </button>
        </Link>
    </div>
);

const NewReportPage: React.FC<{ addReport: (report: Omit<Report, 'id'>) => void }> = ({ addReport }) => {
    const navigate = useNavigate();

    const handleSave = (report: Omit<Report, 'id'>) => {
        addReport(report);
        alert('Relatório salvo com sucesso!');
        navigate('/history');
    };

    const handleCancel = () => {
        navigate('/');
    };
    
    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-center">Criar Novo Relatório de Produção</h1>
            <ReportForm onSave={handleSave} onCancel={handleCancel} />
        </div>
    );
};

const HistoryPage: React.FC<{ reports: Report[]; deleteReport: (id: string) => void, isLoaded: boolean }> = ({ reports, deleteReport, isLoaded }) => (
    <div>
        <h1 className="text-3xl font-bold mb-6 text-center">Histórico de Relatórios</h1>
        {isLoaded ? (
            <HistoryView reports={reports} deleteReport={deleteReport} />
        ) : (
            <div className="text-center text-slate-400">Carregando relatórios...</div>
        )}
    </div>
);

// --- Main App Component ---

const App: React.FC = () => {
    const { reports, addReport, deleteReport, isLoaded } = useReports();
    
    return (
        <HashRouter>
            <Layout>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/new" element={<NewReportPage addReport={addReport} />} />
                    <Route path="/history" element={<HistoryPage reports={reports} deleteReport={deleteReport} isLoaded={isLoaded} />} />
                </Routes>
            </Layout>
        </HashRouter>
    );
};

export default App;
