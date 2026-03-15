const { useState, useMemo } = React;

const BilliardCalculator = () => {
  const [totalBill, setTotalBill] = useState("");
  const [totalHours, setTotalHours] = useState("");
  const [players, setPlayers] = useState([
    { name: "Người A", hours: "1", minutes: "0" },
    { name: "Người B", hours: "1", minutes: "0" }
  ]);
  const [error, setError] = useState("");
  const [calculated, setCalculated] = useState(false);

  // Làm tròn lên
  const formatVND = (value) => {
    const rounded = Math.ceil(value);
    return rounded.toLocaleString("vi-VN") + " ₫";
  };

  const validPlayers = useMemo(
    () =>
      players.filter((p) => {
        const h = parseFloat(p.hours || "0");
        const m = parseFloat(p.minutes || "0");
        const totalMin = h * 60 + m;
        return p.name.trim() !== "" && totalMin > 0;
      }),
    [players]
  );

  // Tính theo số đã làm tròn
  const result = useMemo(() => {
    const total = parseFloat(totalBill);
    const hoursTotal = parseFloat(totalHours);

    if (
      isNaN(total) || total <= 0 ||
      isNaN(hoursTotal) || hoursTotal <= 0 ||
      validPlayers.length === 0
    ) {
      return null;
    }

    const tableTotalMinutes = hoursTotal * 60;

    const perPlayer = [];
    let sumRounded = 0;

    validPlayers.forEach((p) => {
      const h = parseFloat(p.hours || "0");
      const m = parseFloat(p.minutes || "0");
      const playerMinutes = h * 60 + m;

      const rawCost = (playerMinutes / tableTotalMinutes) * total;
      const roundedCost = Math.ceil(rawCost); // làm tròn lên từng người

      sumRounded += roundedCost;

      perPlayer.push({
        name: p.name.trim(),
        hours: h,
        minutes: m,
        minutesTotal: playerMinutes,
        cost: roundedCost
      });
    });

    return {
      perPlayer,
      total,
      hoursTotal,
      sum: sumRounded
    };
  }, [totalBill, totalHours, validPlayers]);

  const handleCalculate = () => {
    const total = parseFloat(totalBill);
    const hoursTotal = parseFloat(totalHours);

    if (isNaN(total) || total <= 0) {
      setError("Vui lòng nhập Tổng tiền bill > 0.");
      setCalculated(false);
      return;
    }
    if (isNaN(hoursTotal) || hoursTotal <= 0) {
      setError("Vui lòng nhập Tổng số giờ > 0.");
      setCalculated(false);
      return;
    }
    if (validPlayers.length === 0) {
      setError("Vui lòng nhập ít nhất 1 người có tên và thời gian > 0.");
      setCalculated(false);
      return;
    }

    setError("");
    setCalculated(true);
  };

  const handlePlayerChange = (index, field, value) => {
    setPlayers((prev) =>
      prev.map((p, i) =>
        i === index ? { ...p, [field]: value } : p
      )
    );
    setCalculated(false);
  };

  const addPlayer = () => {
    setPlayers((prev) => [
      ...prev,
      { name: `Người ${String.fromCharCode(65 + prev.length)}`, hours: "1", minutes: "0" }
    ]);
    setCalculated(false);
  };

  const removePlayer = (index) => {
    setPlayers((prev) => prev.filter((_, i) => i !== index));
    setCalculated(false);
  };

  const buttonDisabled = !totalBill && !totalHours && players.length === 0;

  return (
    <div className="app">
      <div className="header">
        <div className="title-group">
          <div className="title">Bida Split Bill</div>
          <div className="subtitle">
            Tổng tiền bill • Thời gian từng người (giờ + phút)
          </div>
        </div>
        <div className="badge">Time Ratio</div>
      </div>

      <div className="form">
        <div className="field">
          <label>Tổng tiền bill Combo</label>
          <div className="input-wrapper">
            <span className="input-prefix">₫</span>
            <input
              type="number"
              inputMode="decimal"
              pattern="[0-9]*"
              value={totalBill}
              onChange={(e) => {
                setTotalBill(e.target.value);
                setCalculated(false);
              }}
              placeholder="VD: 200000"
            />
          </div>
        </div>

        <div className="field">
          <label>Tổng số giờ Combo</label>
          <div className="input-wrapper">
            <span className="input-prefix">⏱</span>
            <input
              type="number"
              step="0.1"
              inputMode="decimal"
              pattern="[0-9]*"
              value={totalHours}
              onChange={(e) => {
                setTotalHours(e.target.value);
                setCalculated(false);
              }}
              placeholder="VD: 4 (giờ)"
            />
          </div>
        </div>

        <div className="field">
          <label>Thời gian người chơi (Giờ & Phút)</label>
          <div className="players">
            {players.map((player, index) => (
              <div className="player-row" key={index}>
                <div className="input-wrapper player-name-wrapper">
                  <span className="player-prefix">👤</span>
                  <input
                    type="text"
                    value={player.name}
                    onChange={(e) =>
                      handlePlayerChange(index, "name", e.target.value)
                    }
                    placeholder="Tên người chơi"
                  />
                </div>

                <div className="input-wrapper time-input">
                  <span className="time-prefix">Giờ</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={player.hours}
                    onChange={(e) =>
                      handlePlayerChange(index, "hours", e.target.value)
                    }
                    placeholder="0"
                  />
                </div>

                <div className="input-wrapper time-input">
                  <span className="time-prefix">Phút</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={player.minutes}
                    onChange={(e) =>
                      handlePlayerChange(index, "minutes", e.target.value)
                    }
                    placeholder="0"
                  />
                </div>

                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => removePlayer(index)}
                  aria-label="Xóa người chơi"
                >
                  ✕
                </button>
              </div>
            ))}
            <button
              type="button"
              className="add-btn"
              onClick={addPlayer}
            >
              <span>＋ Thêm người chơi</span>
            </button>
          </div>
        </div>

        <button
          className="button"
          onClick={handleCalculate}
          disabled={buttonDisabled}
        >
          Tính tiền từng người
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {calculated && result && !error && (
        <div className="result-card">
          <div className="result-header">
            <div className="result-title">Kết quả chia tiền</div>
            <div className="chip">
              Tổng bill {formatVND(result.total)} • {result.hoursTotal} giờ
            </div>
          </div>

          {result.perPlayer.map((p, idx) => (
            <div className="result-line" key={idx}>
              <span className="result-name">
                {p.name} ({p.hours}h {p.minutes}p)
              </span>
              <span className="result-value">
                {formatVND(p.cost)}
              </span>
            </div>
          ))}

          <div
            className="result-line"
            style={{
              marginTop: 4,
              borderTop: "1px dashed rgba(148,163,184,0.5)",
              paddingTop: 4
            }}
          >
            <span className="result-label">Tổng cộng (theo chia)</span>
            <span className="result-value">
              {formatVND(result.sum)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<BilliardCalculator />);