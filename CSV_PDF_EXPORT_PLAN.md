# CSV/PDF Export for Taxes - Implementation Plan

## **Feature Overview**
Add the ability for FAMILY plan users to export their subscription data and payment history to CSV and PDF formats for tax filing purposes.

---

## **Requirements Analysis**

### **What Data to Export:**
1. **Subscription List**
   - Service name
   - Category
   - Monthly cost
   - Billing cycle (Monthly/Yearly)
   - Next billing date
   - Total annual cost
   - Payment method
   - Status (Active/Cancelled)

2. **Payment History** (if we track it)
   - Date
   - Service
   - Amount
   - Payment method
   - Description

3. **Summary Statistics**
   - Total monthly spending
   - Total annual spending
   - Breakdown by category
   - Tax year totals

### **Access Control:**
- ✅ **FAMILY plan only** - Block BASIC and PRO users
- Show "Upgrade to FAMILY" message for non-FAMILY users
- Add export button in Dashboard or new "Reports" section

---

## **Technical Implementation**

### **Backend (Python/Flask)**

#### **1. New Route: `/api/export/subscriptions`**
```python
@export_bp.route('/export/subscriptions', methods=['GET'])
@jwt_required()
def export_subscriptions():
    """
    Export subscriptions to CSV or PDF
    Query params: ?format=csv|pdf&year=2024
    """
    # Check if user has FAMILY tier
    # Generate CSV or PDF
    # Return file download
```

#### **2. Libraries Needed:**
- **CSV**: Built-in Python `csv` module
- **PDF**: Use `reportlab` or `fpdf` library
  ```bash
  pip install reportlab
  ```

#### **3. CSV Generation:**
```python
import csv
import io
from flask import send_file

def generate_csv(subscriptions, user):
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Headers
    writer.writerow(['Service', 'Category', 'Monthly Cost', 'Billing Cycle', 'Annual Cost', 'Status'])
    
    # Data rows
    for sub in subscriptions:
        annual_cost = sub.cost * 12 if sub.billing_cycle == 'monthly' else sub.cost
        writer.writerow([
            sub.service_name,
            sub.category.name,
            f"${sub.cost}",
            sub.billing_cycle,
            f"${annual_cost}",
            sub.status
        ])
    
    # Summary
    writer.writerow([])
    writer.writerow(['TOTAL ANNUAL', '', '', '', f"${total}", ''])
    
    output.seek(0)
    return send_file(
        io.BytesIO(output.getvalue().encode('utf-8')),
        mimetype='text/csv',
        as_attachment=True,
        download_name=f'subscriptions_export_{year}.csv'
    )
```

#### **4. PDF Generation:**
```python
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph
from reportlab.lib.styles import getSampleStyleSheet

def generate_pdf(subscriptions, user, year):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    
    # Build PDF content
    elements = []
    
    # Title
    styles = getSampleStyleSheet()
    title = Paragraph(f"Subscription Report - Tax Year {year}", styles['Title'])
    elements.append(title)
    
    # Table data
    data = [['Service', 'Category', 'Monthly', 'Billing Cycle', 'Annual Cost']]
    for sub in subscriptions:
        annual = sub.cost * 12 if sub.billing_cycle == 'monthly' else sub.cost
        data.append([
            sub.service_name,
            sub.category.name,
            f"${sub.cost}",
            sub.billing_cycle,
            f"${annual}"
        ])
    
    # Create table
    table = Table(data)
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 14),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    
    elements.append(table)
    doc.build(elements)
    
    buffer.seek(0)
    return send_file(
        buffer,
        mimetype='application/pdf',
        as_attachment=True,
        download_name=f'subscriptions_export_{year}.pdf'
    )
```

---

### **Frontend (React/TypeScript)**

#### **1. API Service (`frontend/src/services/api.ts`):**
```typescript
export const exportAPI = {
    exportCSV: async (year?: number): Promise<Blob> => {
        const params = year ? `?year=${year}` : '';
        const response = await api.get(`/export/subscriptions?format=csv${params}`, {
            responseType: 'blob'
        });
        return response.data;
    },
    
    exportPDF: async (year?: number): Promise<Blob> => {
        const params = year ? `?year=${year}` : '';
        const response = await api.get(`/export/subscriptions?format=pdf${params}`, {
            responseType: 'blob'
        });
        return response.data;
    }
};
```

#### **2. Export Component (`ExportReports.tsx`):**
```tsx
import React, { useState } from 'react';
import { FileDown, FileText, Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { exportAPI } from '../services/api';

const ExportReports: React.FC = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    
    // Check if user has FAMILY tier
    if (user?.effective_tier !== 'FAMILY') {
        return (
            <div className="card p-6">
                <h3 className="text-lg font-bold mb-4">📊 Tax Reports</h3>
                <div className="bg-amber-500/10 border border-amber-500/20 text-amber-600 p-4 rounded-xl">
                    <p className="font-medium">
                        ⚡ CSV/PDF export is a FAMILY plan feature
                    </p>
                    <button className="mt-3 btn-primary">
                        Upgrade to FAMILY
                    </button>
                </div>
            </div>
        );
    }
    
    const handleExport = async (format: 'csv' | 'pdf') => {
        setLoading(true);
        try {
            const blob = format === 'csv' 
                ? await exportAPI.exportCSV(selectedYear)
                : await exportAPI.exportPDF(selectedYear);
            
            // Download file
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `subscriptions_${selectedYear}.${format}`;
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            alert('Export failed');
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <div className="card p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <FileDown className="w-5 h-5 text-primary" />
                Export for Taxes
            </h3>
            
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-2">
                        Select Tax Year
                    </label>
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        className="input-field"
                    >
                        {[2024, 2023, 2022, 2021, 2020].map(year => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                    </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <button
                        onClick={() => handleExport('csv')}
                        disabled={loading}
                        className="btn-secondary flex items-center justify-center gap-2"
                    >
                        <FileText className="w-4 h-4" />
                        Export CSV
                    </button>
                    
                    <button
                        onClick={() => handleExport('pdf')}
                        disabled={loading}
                        className="btn-primary flex items-center justify-center gap-2"
                    >
                        <Download className="w-4 h-4" />
                        Export PDF
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ExportReports;
```

#### **3. Add to Settings Page:**
```tsx
// In Settings.tsx, add a new tab or section

{activeTab === 'billing' && (
    <>
        <PaymentMethodsManager />
        <ExportReports />  {/* Add here */}
    </>
)}
```

---

## **File Structure**

```
backend/
├── routes/
│   └── export.py          # NEW - Export routes
├── services/
│   ├── csv_generator.py   # NEW - CSV generation logic
│   └── pdf_generator.py   # NEW - PDF generation logic
└── requirements.txt       # Add: reportlab

frontend/
├── src/
│   ├── components/
│   │   └── ExportReports.tsx  # NEW - Export UI component
│   └── services/
│       └── api.ts              # UPDATE - Add export API
```

---

## **Implementation Steps**

### **Phase 1: Backend (Priority: High)**
1. ✅ Install reportlab: `pip install reportlab`
2. ✅ Create `backend/routes/export.py`
3. ✅ Implement CSV generation function
4. ✅ Implement PDF generation function
5. ✅ Add tier check (FAMILY only)
6. ✅ Register blueprint in `app.py`

### **Phase 2: Frontend (Priority: High)**
1. ✅ Create `ExportReports.tsx` component
2. ✅ Add export API methods to `api.ts`
3. ✅ Integrate into Settings page (Billing tab)
4. ✅ Add upgrade prompt for non-FAMILY users

### **Phase 3: Testing (Priority: Medium)**
1. ✅ Test CSV download (correct format, data accuracy)
2. ✅ Test PDF download (proper formatting, readability)
3. ✅ Test tier restrictions (BASIC/PRO blocked)
4. ✅ Test different tax years
5. ✅ Test with 0 subscriptions
6. ✅ Test with many subscriptions (pagination in PDF)

### **Phase 4: Polish (Priority: Low)**
1. ✅ Add loading states
2. ✅ Add success/error toasts
3. ✅ Add "What's included" info
4. ✅ Add year range validation
5. ✅ Add file size limits

---

## **Data Format Examples**

### **CSV Output:**
```csv
Service,Category,Monthly Cost,Billing Cycle,Annual Cost,Status
Netflix,Entertainment,$15.99,Monthly,$191.88,Active
Spotify,Entertainment,$9.99,Monthly,$119.88,Active
Adobe CC,Software,$52.99,Monthly,$635.88,Active
Amazon Prime,Shopping,$139.00,Yearly,$139.00,Active

TOTAL ANNUAL,,,,$1,086.64,
```

### **PDF Output:**
- Header: "SubTracker - Tax Year 2024 Expense Report"
- User info: Name, Email, Export Date
- Table with all subscriptions
- Summary section with totals
- Footer: "Generated by SubTracker"

---

## **Security Considerations**

1. ✅ **Authentication Required** - JWT token mandatory
2. ✅ **Tier Verification** - Check `user.effective_tier == 'FAMILY'`
3. ✅ **User Data Only** - Only export current user's subscriptions
4. ✅ **Rate Limiting** - Limit export requests (max 10/hour)
5. ✅ **Input Validation** - Sanitize year parameter

---

## **Future Enhancements**

1. 📅 **Date Range** - Export specific date ranges
2. 📊 **Category Filtering** - Export only specific categories
3. 📧 **Email Reports** - Send monthly summaries via email
4. 📈 **Charts in PDF** - Add spending graphs
5. 💾 **Save Templates** - Custom export formats
6. 🔄 **Recurring Exports** - Schedule automatic exports

---

## **Estimated Time:**
- Backend: **2-3 hours**
- Frontend: **1-2 hours**
- Testing: **1 hour**
- **Total: 4-6 hours**

---

## **Dependencies:**
```txt
# Backend
reportlab==4.0.7

# Frontend  
# No new dependencies needed (uses Blob API)
```

---

Ready to implement? I can start with the backend routes and CSV/PDF generators first! 🚀
