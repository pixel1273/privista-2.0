import io
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether, HRFlowable
)
from reportlab.pdfgen import canvas
from app.services import store


class NumberedCanvas(canvas.Canvas):
    """
    Two-pass canvas to dynamically compute and display total page count: 'Page X of Y'
    along with header and footer rules.
    """
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#64748B"))

        # Header (pages > 1)
        if self._pageNumber > 1:
            self.drawString(36, 11 * 72 - 28, "PriVista — Personal Data Technical Evidence Manifest")
            self.drawRightString(8.5 * 72 - 36, 11 * 72 - 28, "CONFIDENTIAL / HUMAN REVIEW ONLY")
            self.setStrokeColor(colors.HexColor("#E2E8F0"))
            self.setLineWidth(0.5)
            self.line(36, 11 * 72 - 32, 8.5 * 72 - 36, 11 * 72 - 32)

        # Footer (all pages)
        self.setStrokeColor(colors.HexColor("#E2E8F0"))
        self.setLineWidth(0.5)
        self.line(36, 36, 8.5 * 72 - 36, 36)

        footer_text = "PriVista Privacy Intelligence Engine • Technical Audit Manifest"
        self.drawString(36, 24, footer_text)
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(8.5 * 72 - 36, 24, page_str)

        self.restoreState()


def get_report_data(report_id: str) -> dict:
    """
    Fetches and prepares structured data for the given report ID.
    Handles 'evidence_manifest' as well as catalog reports like 'rep-001', 'rep-002', etc.
    """
    inventory_items = list(store.inventory.values())
    gaps_items = list(store.evidence_gaps.values())
    rules_items = list(store.rules.values())

    matched_count = sum(1 for item in inventory_items if item.get("status") == "Matched")
    gap_count = len(gaps_items)
    total_fields = len(inventory_items)
    coverage_score = f"{round((matched_count / total_fields) * 100 if total_fields else 0)}%"

    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S UTC")
    date_str = datetime.now().strftime("%Y-%m-%d")

    # Distinct data sources
    sources = set()
    for item in inventory_items:
        src = item.get("source", "").split(".")[0]
        if src:
            sources.add(src)

    # Category breakdown
    category_counts = {}
    for item in inventory_items:
        cat = item.get("class", "Unclassified")
        category_counts[cat] = category_counts.get(cat, 0) + 1

    if report_id == "evidence_manifest":
        return {
            "id": "evidence_manifest",
            "title": "Personal Data Technical Evidence & Gap Manifest",
            "framework": "Technical Privacy Evidence Inventory (PS-019)",
            "organization": "Enterprise Data Environment",
            "auditor": "PriVista Automated Privacy Engine v2.4",
            "status": "Evidence Compiled for Human Review",
            "generatedDate": date_str,
            "generatedTimestamp": now_str,
            "disclaimer": (
                "Technical discovery evidence only. Does not constitute automated legal compliance determination "
                "or lawful basis inference. All discovered records require fiduciary and compliance officer review."
            ),
            "summary": "Consolidated technical evidence documenting discovered personal data fields, purpose/retention metadata coverage, and identified evidence gaps.",
            "metrics": {
                "totalSources": max(len(sources), 1),
                "discoveredPII": total_fields,
                "metadataMatched": matched_count,
                "unresolvedGaps": gap_count,
                "coverageScore": coverage_score,
                "activeRules": sum(1 for r in rules_items if r.get("enabled")),
            },
            "categoryBreakdown": category_counts,
            "inventory": inventory_items,
            "evidenceGaps": gaps_items,
        }

    # Check store.reports
    base_report = store.reports.get(report_id)
    if not base_report:
        return None

    # Enrich report with related inventory/gaps based on report id
    report = dict(base_report)
    report["generatedTimestamp"] = now_str
    report["auditor"] = "PriVista Automated Privacy Engine v2.4"
    report["organization"] = "Enterprise Data Environment"
    report["disclaimer"] = "Technical discovery evidence only. For audit and internal privacy management review."
    report["metrics"] = {
        "totalSources": max(len(sources), 1),
        "discoveredPII": total_fields,
        "metadataMatched": matched_count,
        "unresolvedGaps": gap_count,
        "coverageScore": coverage_score,
        "activeRules": sum(1 for r in rules_items if r.get("enabled")),
    }
    report["categoryBreakdown"] = category_counts

    if report_id == "rep-001":
        report["inventory"] = inventory_items
    elif report_id == "rep-002":
        report["evidenceGaps"] = gaps_items
    elif report_id == "rep-003":
        report["rules"] = rules_items
    else:
        report["inventory"] = inventory_items
        report["evidenceGaps"] = gaps_items

    return report


def generate_pdf_report(report_data: dict) -> bytes:
    """
    Builds a PDF report document in-memory using ReportLab.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        leftMargin=36,
        rightMargin=36,
        topMargin=44,
        bottomMargin=44,
    )

    styles = getSampleStyleSheet()

    # Custom typography
    title_style = ParagraphStyle(
        "ReportTitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=18,
        leading=22,
        textColor=colors.HexColor("#0F172A"),
    )
    subtitle_style = ParagraphStyle(
        "ReportSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#64748B"),
    )
    badge_style = ParagraphStyle(
        "BadgeText",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=8,
        leading=10,
        textColor=colors.HexColor("#1D4ED8"),
    )
    section_h1 = ParagraphStyle(
        "SectionH1",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=12,
        leading=15,
        textColor=colors.HexColor("#1E293B"),
        spaceBefore=14,
        spaceAfter=6,
    )
    body_style = ParagraphStyle(
        "BodyDark",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=12,
        textColor=colors.HexColor("#334155"),
    )
    disclaimer_style = ParagraphStyle(
        "DisclaimerText",
        parent=styles["Normal"],
        fontName="Helvetica-Oblique",
        fontSize=8,
        leading=11,
        textColor=colors.HexColor("#475569"),
    )
    table_cell = ParagraphStyle(
        "TableCell",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=7.5,
        leading=9.5,
        textColor=colors.HexColor("#1E293B"),
    )
    table_cell_bold = ParagraphStyle(
        "TableCellBold",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=7.5,
        leading=9.5,
        textColor=colors.HexColor("#0F172A"),
    )
    table_header = ParagraphStyle(
        "TableHeader",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=7.5,
        leading=10,
        textColor=colors.white,
    )

    story = []

    # 1. Header Banner
    brand_table_data = [
        [
            Paragraph("<b>PriVista</b> • Privacy Intelligence Platform", badge_style),
            Paragraph(f"<b>STATUS:</b> {report_data.get('status', 'Ready')}", ParagraphStyle(
                "StatusRight", parent=badge_style, alignment=2, textColor=colors.HexColor("#059669")
            ))
        ]
    ]
    brand_table = Table(brand_table_data, colWidths=[350, 190])
    brand_table.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
        ('TOPPADDING', (0, 0), (-1, -1), 0),
        ('LEFTPADDING', (0, 0), (-1, -1), 0),
        ('RIGHTPADDING', (0, 0), (-1, -1), 0),
    ]))
    story.append(brand_table)
    story.append(Spacer(1, 4))

    # Title
    story.append(Paragraph(report_data.get("title", "Privacy Evidence Report"), title_style))
    story.append(Spacer(1, 2))
    story.append(Paragraph(
        f"Framework: <b>{report_data.get('framework', 'Technical Evidence')}</b> • Issued: <b>{report_data.get('generatedDate', '')}</b> • Org: <b>{report_data.get('organization', 'Enterprise Data Environment')}</b>",
        subtitle_style
    ))
    story.append(Spacer(1, 10))

    # 2. Disclaimer Callout Box
    disclaimer_text = report_data.get(
        "disclaimer",
        "Technical discovery evidence only. Does not constitute automated legal compliance determination or lawful basis inference."
    )
    callout_content = [
        [Paragraph(f"<b>LEGAL & COMPLIANCE NOTICE:</b> {disclaimer_text}", disclaimer_style)]
    ]
    callout_table = Table(callout_content, colWidths=[540])
    callout_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor("#F8FAFC")),
        ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ('LINEBEFORE', (0, 0), (0, -1), 3.0, colors.HexColor("#2563EB")),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('LEFTPADDING', (0, 0), (-1, -1), 10),
        ('RIGHTPADDING', (0, 0), (-1, -1), 10),
    ]))
    story.append(callout_table)
    story.append(Spacer(1, 12))

    # 3. Executive Metrics
    metrics = report_data.get("metrics", {})
    metrics_data = [
        [
            Paragraph("<b>DISCOVERED FIELDS</b>", subtitle_style),
            Paragraph("<b>METADATA MATCHED</b>", subtitle_style),
            Paragraph("<b>UNRESOLVED GAPS</b>", subtitle_style),
            Paragraph("<b>COVERAGE SCORE</b>", subtitle_style),
        ],
        [
            Paragraph(f"<font size=14 color='#1e3a8a'><b>{metrics.get('discoveredPII', 0)}</b></font>", body_style),
            Paragraph(f"<font size=14 color='#16a34a'><b>{metrics.get('metadataMatched', 0)}</b></font>", body_style),
            Paragraph(f"<font size=14 color='#dc2626'><b>{metrics.get('unresolvedGaps', 0)}</b></font>", body_style),
            Paragraph(f"<font size=14 color='#2563eb'><b>{metrics.get('coverageScore', 'N/A')}</b></font>", body_style),
        ]
    ]
    metrics_table = Table(metrics_data, colWidths=[135, 135, 135, 135])
    metrics_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor("#F1F5F9")),
        ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('TOPPADDING', (0, 0), (-1, 0), 6),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 2),
        ('TOPPADDING', (0, 1), (-1, 1), 2),
        ('BOTTOMPADDING', (0, 1), (-1, 1), 6),
    ]))
    story.append(metrics_table)
    story.append(Spacer(1, 12))

    # 4. Discovered Inventory Findings Table
    inventory = report_data.get("inventory")
    if inventory:
        story.append(Paragraph("1. Discovered Personal Data Inventory", section_h1))
        story.append(Paragraph(
            "Catalog of personal data elements identified across databases and storage systems with linked governance metadata.",
            body_style
        ))
        story.append(Spacer(1, 6))

        inv_rows = [
            [
                Paragraph("<b>Field Name</b>", table_header),
                Paragraph("<b>Data Class</b>", table_header),
                Paragraph("<b>Source Location</b>", table_header),
                Paragraph("<b>Purpose</b>", table_header),
                Paragraph("<b>Retention</b>", table_header),
                Paragraph("<b>Status</b>", table_header),
            ]
        ]

        for idx, item in enumerate(inventory):
            status = item.get("status", "Unknown")
            status_color = "#16a34a" if status == "Matched" else "#dc2626"
            status_html = f"<font color='{status_color}'><b>{status}</b></font>"

            inv_rows.append([
                Paragraph(f"<b>{item.get('field', '')}</b>", table_cell_bold),
                Paragraph(item.get("class", ""), table_cell),
                Paragraph(item.get("source", ""), table_cell),
                Paragraph(item.get("purpose", "Unspecified"), table_cell),
                Paragraph(item.get("retention", "Undefined"), table_cell),
                Paragraph(status_html, table_cell),
            ])

        inv_table = Table(inv_rows, colWidths=[95, 80, 140, 105, 65, 55])
        inv_style = [
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#1E293B")),
            ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
            ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
            ('LEFTPADDING', (0, 0), (-1, -1), 4),
            ('RIGHTPADDING', (0, 0), (-1, -1), 4),
        ]
        # Alternate row backgrounds
        for r_idx in range(1, len(inv_rows)):
            if r_idx % 2 == 0:
                inv_style.append(('BACKGROUND', (0, r_idx), (-1, r_idx), colors.HexColor("#F8FAFC")))

        inv_table.setStyle(TableStyle(inv_style))
        story.append(inv_table)
        story.append(Spacer(1, 14))

    # 5. Evidence Gaps Register Table
    evidence_gaps = report_data.get("evidenceGaps")
    if evidence_gaps:
        story.append(Paragraph("2. Evidence Gaps Register (Action Required)", section_h1))
        story.append(Paragraph(
            "Discovered personal data attributes lacking validated lawful purpose, retention schedules, or owner assignment.",
            body_style
        ))
        story.append(Spacer(1, 6))

        gap_rows = [
            [
                Paragraph("<b>Field</b>", table_header),
                Paragraph("<b>Data Source</b>", table_header),
                Paragraph("<b>Severity</b>", table_header),
                Paragraph("<b>Missing Metadata</b>", table_header),
                Paragraph("<b>Recommended Action</b>", table_header),
            ]
        ]

        for gap in evidence_gaps:
            sev = gap.get("severity", "Medium")
            sev_color = "#dc2626" if sev == "High" else ("#ea580c" if sev == "Medium" else "#64748b")
            sev_html = f"<font color='{sev_color}'><b>{sev}</b></font>"

            missing = gap.get("missingAttributes") or gap.get("missing_attributes") or []
            if isinstance(missing, list):
                missing_str = ", ".join(missing) if missing else (gap.get("gapReason") or "Unspecified")
            else:
                missing_str = str(missing)

            gap_rows.append([
                Paragraph(f"<b>{gap.get('field', '')}</b>", table_cell_bold),
                Paragraph(gap.get("source", ""), table_cell),
                Paragraph(sev_html, table_cell),
                Paragraph(missing_str, table_cell),
                Paragraph(gap.get("recommendation", "Assign purpose & retention."), table_cell),
            ])

        gap_table = Table(gap_rows, colWidths=[100, 130, 50, 110, 150])
        gap_style = [
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#0F172A")),
            ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
            ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
            ('LEFTPADDING', (0, 0), (-1, -1), 4),
            ('RIGHTPADDING', (0, 0), (-1, -1), 4),
        ]
        for r_idx in range(1, len(gap_rows)):
            if r_idx % 2 == 0:
                gap_style.append(('BACKGROUND', (0, r_idx), (-1, r_idx), colors.HexColor("#FEF2F2" if r_idx % 4 == 0 else "#FFFFFF")))

        gap_table.setStyle(TableStyle(gap_style))
        story.append(gap_table)
        story.append(Spacer(1, 14))

    # 6. Rules Configuration (if rep-003)
    rules = report_data.get("rules")
    if rules:
        story.append(Paragraph("3. Active Detection Rules Configuration", section_h1))
        story.append(Spacer(1, 6))
        rule_rows = [
            [
                Paragraph("<b>Rule Name</b>", table_header),
                Paragraph("<b>Identifier</b>", table_header),
                Paragraph("<b>Category</b>", table_header),
                Paragraph("<b>Algorithm / NER</b>", table_header),
                Paragraph("<b>Confidence Threshold</b>", table_header),
            ]
        ]
        for r in rules:
            rule_rows.append([
                Paragraph(f"<b>{r.get('name', '')}</b>", table_cell_bold),
                Paragraph(r.get("identifier", ""), table_cell),
                Paragraph(r.get("category", ""), table_cell),
                Paragraph(r.get("algorithm", ""), table_cell),
                Paragraph(f"{r.get('confidenceThreshold', 80)}%", table_cell),
            ])
        rules_table = Table(rule_rows, colWidths=[120, 90, 90, 160, 80])
        rules_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#1E293B")),
            ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
            ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ]))
        story.append(rules_table)
        story.append(Spacer(1, 14))

    # 7. Verification & Sign-Off Section
    sign_off_data = [
        [
            Paragraph("<b>Evidence Compiled By:</b>", table_cell),
            Paragraph(report_data.get("auditor", "PriVista Automated Privacy Engine v2.4"), table_cell_bold),
            Paragraph("<b>Human Reviewer Signature:</b>", table_cell),
            Paragraph("____________________________", table_cell),
        ],
        [
            Paragraph("<b>Verification Date:</b>", table_cell),
            Paragraph(report_data.get("generatedDate", ""), table_cell),
            Paragraph("<b>Compliance Decision:</b>", table_cell),
            Paragraph("[  ] Approved   [  ] Remediation Req.", table_cell),
        ]
    ]
    sign_off_table = Table(sign_off_data, colWidths=[110, 160, 130, 140])
    sign_off_table.setStyle(TableStyle([
        ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor("#F8FAFC")),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
    ]))

    story.append(KeepTogether([
        Paragraph("3. Human Review & Verification Sign-Off", section_h1) if not rules else Paragraph("4. Human Review & Verification Sign-Off", section_h1),
        Spacer(1, 4),
        sign_off_table,
    ]))

    doc.build(story, canvasmaker=NumberedCanvas)
    buffer.seek(0)
    return buffer.getvalue()
