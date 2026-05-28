import React from "react";
import "./Tabela.css";
import Badge from "../UI/Badge";

const Tabela = ({ colunas, dados, renderAcoes }) => {
  return (
    <div className="tabela-wrapper">
      <table className="tabela-componente">
        <thead>
          <tr>
            {colunas.map((col, index) => (
              <th key={index}>{col.label}</th>
            ))}
            {/* se a tabela tiver ações, adiciona a coluna ações */}
            {renderAcoes && <th>Ações</th>}
          </tr>
        </thead>
        <tbody>
          {dados.map((linha, rowIndex) => (
            <tr key={rowIndex}>
              {colunas.map((col, colIndex) => (
                <td key={colIndex}>
                  {/* chama Badge se a coluna for de status */}
                  {col.key === "status" ? (
                    <Badge status={linha[col.key]} />
                  ) : (
                    linha[col.key]
                  )}
                </td>
              ))}
              {/* renderiza os botões de ação específicos para cada linha */}
              {renderAcoes && (
                <td className="acoes-cell">{renderAcoes(linha)}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Tabela;
