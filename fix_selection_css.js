const fs = require('fs');
let css = fs.readFileSync('styles/selection.css', 'utf8');

// Update grid-template-columns for one line
css = css.replace('grid-template-columns: repeat(auto-fit, minmax(450px, 1fr));', 'grid-template-columns: repeat(3, 1fr);');

// Add family-card styles
const familyStyles = \
.family-card::before {
    background: linear-gradient(90deg, #8b5cf6, #a78bfa);
}

.family-card:hover {
    border-color: #a78bfa;
}

.family-card:focus {
    border-color: #8b5cf6;
    box-shadow: var(--shadow-xl), 0 0 0 4px rgba(139, 92, 246, 0.2);
}

.family-card .card-icon {
    background: linear-gradient(135deg, #8b5cf6, #a78bfa);
}
\;
if(!css.includes('.family-card::before')) {
    css = css.replace('.doctor-card .card-icon {', familyStyles + '\n.doctor-card .card-icon {');
}

fs.writeFileSync('styles/selection.css', css);

