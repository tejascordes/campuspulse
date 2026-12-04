import os
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, PageBreak, Image, Table, TableStyle, HRFlowable
)
from reportlab.pdfgen import canvas

# Output directory & path
OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__))
PDF_PATH = os.path.join(OUTPUT_DIR, "CampusPulse_SRS_Document.pdf")
IMG_DIR = os.path.join(OUTPUT_DIR, "assets", "srs_diagrams")
os.makedirs(IMG_DIR, exist_ok=True)

# -------------------------------------------------------------
# 1. Generate Updated Figures using Matplotlib
# -------------------------------------------------------------

def generate_figure_1_1():
    """System Architecture & End-to-End Platform Workflow"""
    fig, ax = plt.subplots(figsize=(6.8, 4.3), dpi=300)
    ax.set_xlim(0, 11)
    ax.set_ylim(0, 10)
    ax.axis('off')

    def draw_box(x, y, w, h, text, fc="#fafafa", ec="#222222", tc="#111827", bold=False):
        box = patches.FancyBboxPatch(
            (x - w / 2, y - h / 2), w, h,
            boxstyle="round,pad=0.18", ec=ec, fc=fc, lw=1.2
        )
        ax.add_patch(box)
        ax.text(
            x, y, text, ha='center', va='center',
            fontsize=8.3, fontweight='bold' if bold else 'medium', color=tc
        )

    draw_box(5.5, 8.9, 4.4, 0.9, "Unified Login & Google OAuth 2.0 (@thapar.edu)", fc="#FFF5F5", ec="#FF385C", bold=True)
    draw_box(2.1, 6.4, 3.2, 1.0, "Campus Buzz Feed\n(Filters Dropdown & Reports)", fc="#ffffff")
    draw_box(5.5, 6.4, 3.0, 1.0, "Explore TIET Map\n(15 Clusters & Link Events)", fc="#ffffff")
    draw_box(8.9, 6.4, 3.1, 1.0, "Profile & Calendar\n(3-Tier Privacy & Flair)", fc="#ffffff")

    draw_box(2.6, 3.6, 3.8, 1.0, "Society Accounts & Hierarchy\n(EB -> Core/EC -> Members)", fc="#EFF6FF", ec="#2563EB")
    draw_box(8.4, 3.6, 4.0, 1.0, "Admin Dashboard\n(Approvals & Reported Content)", fc="#18181B", ec="#18181B", tc="#FFFFFF", bold=True)

    draw_box(5.5, 1.1, 7.6, 0.95, "FastAPI Async Backend (SQLite / PostgreSQL)  +  Offline MockStore Fallback", fc="#ECFDF5", ec="#059669", bold=True)

    arrow = dict(arrowstyle="->", color="#374151", lw=1.1, mutation_scale=11)
    ax.annotate("", xy=(2.4, 7.05), xytext=(4.3, 8.35), arrowprops=arrow)
    ax.annotate("", xy=(5.5, 7.05), xytext=(5.5, 8.35), arrowprops=arrow)
    ax.annotate("", xy=(8.6, 7.05), xytext=(6.7, 8.35), arrowprops=arrow)

    ax.annotate("", xy=(2.5, 4.25), xytext=(2.1, 5.75), arrowprops=arrow)
    ax.annotate("", xy=(8.2, 4.25), xytext=(2.7, 5.75), arrowprops=arrow)
    ax.text(5.2, 5.05, "Report Posts / Comments", fontsize=7.5, style='italic', color="#9F1239", ha='center')

    ax.annotate("", xy=(4.3, 5.75), xytext=(3.1, 4.25), arrowprops=arrow)
    ax.annotate("", xy=(8.7, 4.25), xytext=(8.9, 5.75), arrowprops=arrow)

    ax.annotate("", xy=(4.0, 1.7), xytext=(2.8, 2.95), arrowprops=arrow)
    ax.annotate("", xy=(7.0, 1.7), xytext=(8.2, 2.95), arrowprops=arrow)

    path = os.path.join(IMG_DIR, "fig1_1_workflow.png")
    plt.tight_layout()
    plt.savefig(path, bbox_inches='tight', facecolor='white')
    plt.close()
    return path


def generate_figure_2_1():
    """Stakeholder & 3-Tier Society Flair Hierarchy diagram"""
    fig, ax = plt.subplots(figsize=(6.8, 3.6), dpi=300)
    ax.set_xlim(0, 11)
    ax.set_ylim(0, 7.5)
    ax.axis('off')

    def draw_box(x, y, w, h, text, fc="#ffffff", ec="#222222", tc="#111827", bold=False):
        box = patches.FancyBboxPatch((x - w / 2, y - h / 2), w, h, boxstyle="round,pad=0.12", ec=ec, fc=fc, lw=1.15)
        ax.add_patch(box)
        ax.text(x, y, text, ha='center', va='center', fontsize=8.3, fontweight='bold' if bold else 'normal', color=tc)

    draw_box(5.5, 6.5, 3.8, 0.85, "CampusPulse Authenticated Users", fc="#F3F4F6", bold=True)
    draw_box(2.0, 4.3, 2.8, 0.85, "Students\n(Personal Account)", fc="#EFF6FF", ec="#2563EB")
    draw_box(5.5, 4.3, 3.0, 0.85, "Official Society Account\n(Approved Club)", fc="#FFF5F5", ec="#FF385C")
    draw_box(9.0, 4.3, 2.9, 0.85, "System Admin\n(tkorde_be@thapar.edu)", fc="#18181B", ec="#18181B", tc="#FFFFFF", bold=True)

    # Flair hierarchy chain below Society Account
    draw_box(5.5, 2.5, 2.9, 0.75, "Executive Board (EB)", fc="#FFFBEB", ec="#D97706")
    draw_box(2.1, 0.9, 2.9, 0.75, "Core / Exec. Committee", fc="#FAFAFA", ec="#4B5563")
    draw_box(8.9, 0.9, 2.6, 0.75, "Members", fc="#FAFAFA", ec="#4B5563")

    ax.plot([5.5, 5.5], [6.0, 5.3], color="#222222", lw=1.1)
    ax.plot([2.0, 9.0], [5.3, 5.3], color="#222222", lw=1.1)
    for cx in (2.0, 5.5, 9.0):
        ax.annotate("", xy=(cx, 4.82), xytext=(cx, 5.3), arrowprops=dict(arrowstyle="->", color="#222222", lw=1.1))

    # Approval arrows
    ax.annotate("", xy=(5.5, 2.95), xytext=(5.5, 3.8), arrowprops=dict(arrowstyle="->", color="#FF385C", lw=1.1))
    ax.text(6.6, 3.4, "Approves EB", fontsize=7.5, color="#FF385C", style='italic')

    ax.annotate("", xy=(2.6, 1.35), xytext=(4.4, 2.15), arrowprops=dict(arrowstyle="->", color="#D97706", lw=1.1))
    ax.text(2.4, 1.95, "EB Approves Core", fontsize=7.5, color="#B45309", style='italic')

    ax.annotate("", xy=(7.45, 0.9), xytext=(3.65, 0.9), arrowprops=dict(arrowstyle="->", color="#4B5563", lw=1.1))
    ax.text(5.5, 1.2, "Core Approves Members", fontsize=7.5, color="#4B5563", style='italic', ha='center')

    path = os.path.join(IMG_DIR, "fig2_1_users.png")
    plt.tight_layout()
    plt.savefig(path, bbox_inches='tight', facecolor='white')
    plt.close()
    return path


def generate_figure_2_2():
    """Entity-Relationship / Data Schema Diagram"""
    fig, ax = plt.subplots(figsize=(7.2, 4.6), dpi=300)
    ax.set_xlim(0, 12.5)
    ax.set_ylim(0, 8.8)
    ax.axis('off')

    def draw_table(x, y, w, h, title, fields):
        box_hdr = patches.Rectangle((x, y + h - 0.45), w, 0.45, ec="black", fc="#222222", lw=1)
        ax.add_patch(box_hdr)
        ax.text(x + w / 2, y + h - 0.225, title, ha='center', va='center', color='white', fontsize=7.8, fontweight='bold')
        box_bdy = patches.Rectangle((x, y), w, h - 0.45, ec="black", fc="#fafafa", lw=1)
        ax.add_patch(box_bdy)
        for i, fld in enumerate(fields):
            ax.text(x + 0.12, y + h - 0.72 - (i * 0.32), fld, fontsize=6.9, va='center')

    draw_table(0.3, 4.4, 3.2, 3.8, "USERS", [
        "id (PK)", "name, email (UK)", "account_type", "society_name / status",
        "bio, avatar_url", "default_calendar_privacy"
    ])
    draw_table(4.4, 5.0, 3.4, 3.2, "POSTS & COMMENTS", [
        "post_id (PK)", "society_name, title", "categories_json", "upvotes, comment_count",
        "comment_id, author_flair"
    ])
    draw_table(8.8, 5.0, 3.4, 3.2, "REPORTS", [
        "id (PK)", "target_type (POST|COMMENT)", "target_id, post_id (FK)",
        "reason, details", "status (PENDING|RESOLVED)"
    ])
    draw_table(0.3, 0.5, 3.2, 3.3, "FLAIR_REQUESTS", [
        "id (PK)", "user_email", "society_name", "tier (EB|CORE|MEMBER)",
        "required_approver_tier", "status"
    ])
    draw_table(4.4, 0.5, 3.4, 3.6, "EVENTS & CALENDAR", [
        "event_id (PK)", "title, society_name", "linked_pin_id (FK)", "event_date, venue",
        "is_registered, visibility"
    ])
    draw_table(8.8, 0.5, 3.4, 3.6, "MAP_PINS (15 Clusters)", [
        "id (PK)", "name, category (Hostels...)", "latitude, longitude",
        "rating, distance_metric", "description"
    ])

    ax.plot([3.5, 4.4], [6.4, 6.4], color='#374151', lw=1.1, ls='--')
    ax.plot([7.8, 8.8], [6.4, 6.4], color='#FF385C', lw=1.1, ls='--')
    ax.plot([1.9, 1.9], [4.4, 3.8], color='#374151', lw=1.1, ls='--')
    ax.plot([6.1, 6.1], [5.0, 4.1], color='#374151', lw=1.1, ls='--')
    ax.plot([7.8, 8.8], [2.3, 2.3], color='#059669', lw=1.2, ls='--')

    path = os.path.join(IMG_DIR, "fig2_2_entities.png")
    plt.tight_layout()
    plt.savefig(path, bbox_inches='tight', facecolor='white')
    plt.close()
    return path


def generate_figure_2_3():
    """Student & Event-to-Place Workflow"""
    fig, ax = plt.subplots(figsize=(6.8, 2.3), dpi=300)
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 3.6)
    ax.axis('off')

    steps = [
        ("1. Unified Auth", "Email or Google OAuth\n(@thapar.edu SSO)"),
        ("2. Feed & Report", "Filters Dropdown, Threads\n& Post/Comment Report"),
        ("3. Explore & Link", "15 Grouped Clusters\n& Link Event to Place"),
        ("4. Profile & Flair", "Saved Events, 3-Tier\nPrivacy & Role Switch")
    ]

    for i, (st, desc) in enumerate(steps):
        x = 0.4 + i * 2.95
        box_hdr = patches.Rectangle((x, 2.2), 2.55, 0.6, ec="black", fc="#222222", lw=1)
        ax.add_patch(box_hdr)
        ax.text(x + 1.275, 2.5, st, ha='center', va='center', color='white', fontsize=7.8, fontweight='bold')

        box_bdy = patches.Rectangle((x, 0.55), 2.55, 1.65, ec="black", fc="#ffffff", lw=1)
        ax.add_patch(box_bdy)
        ax.text(x + 1.275, 1.375, desc, ha='center', va='center', fontsize=7.3)

        if i < 3:
            ax.annotate("", xy=(x + 2.9, 1.65), xytext=(x + 2.6, 1.65),
                        arrowprops=dict(arrowstyle="->", color="#FF385C", lw=1.2))

    path = os.path.join(IMG_DIR, "fig2_3_student_activity.png")
    plt.tight_layout()
    plt.savefig(path, bbox_inches='tight', facecolor='white')
    plt.close()
    return path


def generate_figure_2_4():
    """Society Lead & Admin Moderation Activities"""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.8, 2.8), dpi=300)
    for ax in (ax1, ax2):
        ax.set_xlim(0, 6)
        ax.set_ylim(0, 6.2)
        ax.axis('off')

    b1 = patches.Rectangle((0.3, 0.4), 5.4, 5.2, ec="black", fc="#fbfbfb", lw=1.15)
    ax1.add_patch(b1)
    bh1 = patches.Rectangle((0.3, 4.7), 5.4, 0.9, ec="black", fc="#FF385C")
    ax1.add_patch(bh1)
    ax1.text(3.0, 5.15, "Official Society Activities", ha='center', va='center', color='white', fontsize=8.4, fontweight='bold')
    activities_lead = [
        "• Publish Official Buzz Posts",
        "• Create & Link Events to Map Places",
        "• Broadcast Society Stories",
        "• Approve Executive Board (EB) Flairs",
    ]
    for i, act in enumerate(activities_lead):
        ax1.text(0.55, 3.9 - i * 0.9, act, fontsize=7.6)

    b2 = patches.Rectangle((0.3, 0.4), 5.4, 5.2, ec="black", fc="#fbfbfb", lw=1.15)
    ax2.add_patch(b2)
    bh2 = patches.Rectangle((0.3, 4.7), 5.4, 0.9, ec="black", fc="#18181B")
    ax2.add_patch(bh2)
    ax2.text(3.0, 5.15, "System Admin Activities", ha='center', va='center', color='white', fontsize=8.4, fontweight='bold')
    activities_admin = [
        "• Approve / Reject Society Requests",
        "• Review Reported Posts & Comments",
        "• Delete Violations or Dismiss Flags",
        "• Audit Platform Metrics & CI Health",
    ]
    for i, act in enumerate(activities_admin):
        ax2.text(0.55, 3.9 - i * 0.9, act, fontsize=7.6)

    path = os.path.join(IMG_DIR, "fig2_4_lead_admin.png")
    plt.tight_layout()
    plt.savefig(path, bbox_inches='tight', facecolor='white')
    plt.close()
    return path


# -------------------------------------------------------------
# 2. Numbered Canvas for Footer Page Numbers
# -------------------------------------------------------------

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super(NumberedCanvas, self).__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_number(num_pages)
            canvas.Canvas.showPage(self)
        canvas.Canvas.save(self)

    def draw_page_number(self, page_count):
        self.saveState()
        self.setFont("Times-Roman", 10)
        self.drawCentredString(letter[0] / 2.0, 36, f"{self._pageNumber}")
        self.restoreState()


# -------------------------------------------------------------
# 3. Build Comprehensive SRS PDF (v2.0)
# -------------------------------------------------------------

def build_pdf():
    fig1 = generate_figure_1_1()
    fig2 = generate_figure_2_1()
    fig3 = generate_figure_2_2()
    fig4 = generate_figure_2_3()
    fig5 = generate_figure_2_4()

    doc = SimpleDocTemplate(
        PDF_PATH,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle('DocTitle', parent=styles['Heading1'], fontName='Times-Bold', fontSize=19, leading=24, alignment=1, spaceAfter=12)
    subtitle_style = ParagraphStyle('DocSubTitle', parent=styles['Normal'], fontName='Times-Roman', fontSize=12.5, leading=16, alignment=1, spaceAfter=12)
    h1_style = ParagraphStyle('Heading1_Custom', fontName='Times-Bold', fontSize=14.5, leading=18, spaceBefore=10, spaceAfter=7)
    h2_style = ParagraphStyle('Heading2_Custom', fontName='Times-Bold', fontSize=11.5, leading=14.5, spaceBefore=8, spaceAfter=4)
    body_style = ParagraphStyle('Body_Custom', fontName='Times-Roman', fontSize=9.8, leading=14, spaceAfter=5, alignment=4)
    cell_style = ParagraphStyle('Cell_Custom', fontName='Times-Roman', fontSize=8.5, leading=11.5)
    cell_bold = ParagraphStyle('Cell_Bold', fontName='Times-Bold', fontSize=8.5, leading=11.5)
    caption_style = ParagraphStyle('Caption_Custom', fontName='Times-Italic', fontSize=8.8, leading=12, alignment=1, spaceBefore=4, spaceAfter=8)
    toc_item_style = ParagraphStyle('TOC_Item', fontName='Times-Roman', fontSize=10, leading=17)
    toc_sub_style = ParagraphStyle('TOC_SubItem', fontName='Times-Roman', fontSize=9.8, leading=16, leftIndent=18)

    def make_table(rows, col_widths):
        t = Table(rows, colWidths=col_widths, repeatRows=1)
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#222222')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#D1D5DB')),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('TOPPADDING', (0, 0), (-1, -1), 5),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
            ('LEFTPADDING', (0, 0), (-1, -1), 6),
            ('RIGHTPADDING', (0, 0), (-1, -1), 6),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F9FAFB')]),
        ]))
        return t

    story = []

    # ==================== PAGE 1: TITLE PAGE ====================
    story.append(Spacer(1, 36))
    story.append(HRFlowable(width="100%", thickness=3.5, color=colors.black, spaceAfter=44))
    story.append(Spacer(1, 20))
    story.append(Paragraph("SOFTWARE REQUIREMENTS<br/>SPECIFICATION", title_style))
    story.append(Spacer(1, 16))
    story.append(Paragraph("for", subtitle_style))
    story.append(Spacer(1, 12))
    story.append(Paragraph("CAMPUSPULSE WEBSITE", title_style))
    story.append(Spacer(1, 28))
    story.append(Paragraph("Version 2.0", subtitle_style))
    story.append(Paragraph("Aligned with TIET UCS503P Software Engineering Template", subtitle_style))
    story.append(Spacer(1, 56))

    prep_data = [
        [Paragraph("<b>Prepared by :</b>", body_style), Paragraph("<b>1. Tejas Korde</b> (1024240034)<br/><b>2. Daanish Narang</b> (1024240054)<br/><b>3. Harshit Garg</b> (1024240138)", body_style)],
        [Paragraph("<b>Course / Lab :</b>", body_style), Paragraph("UCS503P Software Engineering (2026-27 ODD)<br/>Department of Computer Science &amp; Engineering<br/>Thapar Institute of Engineering &amp; Technology, Patiala", body_style)],
        [Paragraph("<b>Date :</b>", body_style), Paragraph("December 4, 2026", body_style)]
    ]
    prep_table = Table(prep_data, colWidths=[110, 320])
    prep_table.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('BOTTOMPADDING', (0, 0), (-1, -1), 11)]))
    story.append(prep_table)
    story.append(PageBreak())

    # ==================== PAGE 2: CONTENTS ====================
    story.append(Spacer(1, 10))
    story.append(Paragraph("Contents", title_style))
    story.append(Spacer(1, 10))
    toc_rows = [
        ["1  Introduction", "3"],
        ["    1.1  Purpose, Objectives & Evaluation Criteria", "3"],
        ["    1.2  Project Scope (In-Scope & Out-of-Scope)", "3"],
        ["2  Stakeholders & Overall Description", "5"],
        ["    2.1  Stakeholders & User Classes", "5"],
        ["    2.2  System Architecture & Entity Relationships", "6"],
        ["    2.3  Operating Environment", "7"],
        ["3  Key Features & System Workflows", "8"],
        ["    3.1  Key Features & Priority Matrix", "8"],
        ["    3.2  User, Society & Admin Activity Flows", "9"],
        ["4  Specific Requirements", "10"],
        ["    4.1  Functional Requirements (FR-01 to FR-12)", "10"],
        ["    4.2  Non-Functional Requirements (NFR-01 to NFR-08)", "11"],
        ["5  Constraints, Assumptions & Business Rules", "12"],
        ["6  Future Evolution", "12"],
    ]
    toc_data = [[Paragraph(f"<b>{r[0]}</b>" if not r[0].startswith(" ") else r[0].strip(), toc_item_style if not r[0].startswith(" ") else toc_sub_style), Paragraph(r[1], toc_item_style)] for r in toc_rows]
    toc_table = Table(toc_data, colWidths=[450, 30])
    toc_table.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'MIDDLE'), ('BOTTOMPADDING', (0, 0), (-1, -1), 2), ('TOPPADDING', (0, 0), (-1, -1), 2)]))
    story.append(toc_table)
    story.append(PageBreak())

    # ==================== SECTION 1: INTRODUCTION ====================
    story.append(Paragraph("1 &nbsp; Introduction", h1_style))
    story.append(Paragraph("1.1 &nbsp; Purpose, Objectives &amp; Evaluation Criteria", h2_style))
    story.append(Paragraph(
        "In large residential campuses such as Thapar Institute of Engineering &amp; Technology (TIET), event schedules, club announcements, "
        "hackathons, and venue details are scattered across informal WhatsApp groups, social media reels, and noticeboards. "
        "<b>CampusPulse</b> unifies campus discovery, interactive navigation, and privacy-aware scheduling into a single verified Single Page Application (SPA).",
        body_style
    ))
    obj_rows = [
        [Paragraph("<b>ID</b>", cell_bold), Paragraph("<b>Objective</b>", cell_bold), Paragraph("<b>Measurable Evaluation Criterion</b>", cell_bold)],
        [Paragraph("OBJ-01", cell_style), Paragraph("Centralize Campus Discovery", cell_style), Paragraph("Consolidate society buzz &amp; events with Filters dropdown latency &lt; 50ms.", cell_style)],
        [Paragraph("OBJ-02", cell_style), Paragraph("Simplify Campus Navigation", cell_style), Paragraph("Locate any of 15 grouped campus clusters &amp; link events within &lt;= 3 clicks.", cell_style)],
        [Paragraph("OBJ-03", cell_style), Paragraph("Privacy-Aware Scheduling", cell_style), Paragraph("Save/register events under 3 privacy tiers (Only Me, Close Friends, All Friends).", cell_style)],
        [Paragraph("OBJ-04", cell_style), Paragraph("Verified Governance &amp; Safety", cell_style), Paragraph("3-tier society flair approvals and post/comment reporting into Admin review queue.", cell_style)],
        [Paragraph("OBJ-05", cell_style), Paragraph("Continuous Reliability", cell_style), Paragraph("FCP &lt;= 1.5s, offline MockStore fallback, and 100% green CI/CD pipeline.", cell_style)],
    ]
    story.append(make_table(obj_rows, [60, 145, 295]))
    story.append(Spacer(1, 8))

    story.append(Paragraph("1.2 &nbsp; Project Scope", h2_style))
    story.append(Paragraph(
        "<b>In-Scope:</b> (1) Unified login and Google OAuth 2.0 (@thapar.edu) with automatic role resolution; "
        "(2) Campus Buzz &amp; Events Feed with a compact Filters dropdown (11 tags) and threaded discussions; "
        "(3) Calibrated static TIET Campus Map (90-degree rotation, overlay zoom/reset controls, 15 grouped clusters across Hostels, Academic, Society Hub, Food, Sports, Recreational) with Event-to-Place linking; "
        "(4) Profile schedule with Saved &amp; Registered Events, collapsible Society Application accordion, optional 3-tier Society Flair add-on, and 3-Account-Type View Switcher; "
        "(5) Post/Comment Reporting modal feeding the Admin Dashboard Reported Content review queue; and "
        "(6) Client-side MockStore fallback and React ErrorBoundary recovery.",
        body_style
    ))
    story.append(Paragraph(
        "<b>Out-of-Scope:</b> Turn-by-turn indoor/outdoor GPS pathfinding, commercial payment processing for fest tickets, and native mobile binaries.",
        body_style
    ))
    story.append(Spacer(1, 6))
    story.append(Image(fig1, width=440, height=260))
    story.append(Paragraph("Figure 1.1: CampusPulse System Workflow &amp; Decoupled Architecture", caption_style))
    story.append(PageBreak())

    # ==================== SECTION 2: STAKEHOLDERS & OVERALL DESCRIPTION ====================
    story.append(Paragraph("2 &nbsp; Stakeholders &amp; Overall Description", h1_style))
    story.append(Paragraph("2.1 &nbsp; Stakeholders &amp; User Classes", h2_style))
    stake_rows = [
        [Paragraph("<b>Stakeholder</b>", cell_bold), Paragraph("<b>Role</b>", cell_bold), Paragraph("<b>Primary Concerns &amp; Touchpoints</b>", cell_bold)],
        [Paragraph("TIET Students (UG/PG)", cell_style), Paragraph("Primary Users", cell_style), Paragraph("Fast event filtering, campus navigation, saved calendar privacy, reporting.", cell_style)],
        [Paragraph("Freshmen &amp; Visitors", cell_style), Paragraph("Navigators", cell_style), Paragraph("Finding Hostels (A-Q, PG), TAN/CS/TSLAS blocks, Dining &amp; Sports zones.", cell_style)],
        [Paragraph("Society Leads (EB/Core)", cell_style), Paragraph("Publishers", cell_style), Paragraph("Publishing posts, linking events to map pins, approving junior committee flairs.", cell_style)],
        [Paragraph("System Administrators", cell_style), Paragraph("Governance", cell_style), Paragraph("Approving club accounts, reviewing reported posts/comments, moderating spam.", cell_style)],
        [Paragraph("Faculty / DoSA &amp; Dev Team", cell_style), Paragraph("Oversight &amp; QA", cell_style), Paragraph("Policy compliance, CI/CD stability, strict documentation parity.", cell_style)],
    ]
    story.append(make_table(stake_rows, [130, 95, 275]))
    story.append(Spacer(1, 8))
    story.append(Image(fig2, width=430, height=225))
    story.append(Paragraph("Figure 2.1: User Classes &amp; 3-Tier Society Flair Hierarchy", caption_style))
    story.append(PageBreak())

    story.append(Paragraph("2.2 &nbsp; Data Model &amp; Entity Relationships", h2_style))
    story.append(Image(fig3, width=470, height=280))
    story.append(Paragraph("Figure 2.2: Entity-Relationship Diagram (Users, Posts/Comments, Events, Map Pins, Reports &amp; Flair)", caption_style))
    story.append(Paragraph("2.3 &nbsp; Operating Environment", h2_style))
    story.append(Paragraph(
        "<b>Client:</b> Chrome 110+, Edge 110+, Firefox 110+, Safari 16+ running React 19, Vite 8, Tailwind CSS, Framer Motion, and Leaflet (CRS.Simple).<br/>"
        "<b>Server:</b> Python 3.11+, FastAPI, Uvicorn ASGI, SQLAlchemy 2.0 (sqlalchemy[asyncio] + greenlet), Pydantic v2, bcrypt, python-jose.<br/>"
        "<b>Storage &amp; CI:</b> Async SQLite (aiosqlite) / PostgreSQL 15+, client localStorage MockStore fallback, GitHub Actions CI &amp; MkDocs Material.",
        body_style
    ))
    story.append(PageBreak())

    # ==================== SECTION 3: KEY FEATURES & WORKFLOWS ====================
    story.append(Paragraph("3 &nbsp; Key Features &amp; System Workflows", h1_style))
    story.append(Paragraph("3.1 &nbsp; Key System Features &amp; Priority Matrix", h2_style))
    feat_rows = [
        [Paragraph("<b>ID</b>", cell_bold), Paragraph("<b>Feature</b>", cell_bold), Paragraph("<b>Description</b>", cell_bold), Paragraph("<b>Priority</b>", cell_bold)],
        [Paragraph("SF-01", cell_style), Paragraph("Unified &amp; Google OAuth", cell_style), Paragraph("Unified email login + Google Identity Services (@thapar.edu) with auto role detection.", cell_style), Paragraph("High", cell_style)],
        [Paragraph("SF-02", cell_style), Paragraph("Feed &amp; Filters Dropdown", cell_style), Paragraph("Campus Buzz &amp; Events feed with compact Filters dropdown (11 tags) and threads.", cell_style), Paragraph("High", cell_style)],
        [Paragraph("SF-03", cell_style), Paragraph("Grouped Map &amp; Event Linking", cell_style), Paragraph("Static TIET map (90° rotation, 15 clusters incl. Hostels) + Link Event to Place.", cell_style), Paragraph("High", cell_style)],
        [Paragraph("SF-04", cell_style), Paragraph("Reporting &amp; Admin Review", cell_style), Paragraph("Flag posts/comments via ReportModal; Admin Reported Content tab to Dismiss/Delete.", cell_style), Paragraph("High", cell_style)],
        [Paragraph("SF-05", cell_style), Paragraph("Saved Schedule &amp; Privacy", cell_style), Paragraph("Saved &amp; Registered Events list on Profile with 3-tier calendar privacy.", cell_style), Paragraph("High", cell_style)],
        [Paragraph("SF-06", cell_style), Paragraph("3-Account View Switcher", cell_style), Paragraph("Profile switcher to preview Student, Society, and Admin views live.", cell_style), Paragraph("Medium", cell_style)],
        [Paragraph("SF-07", cell_style), Paragraph("Optional Society Flair", cell_style), Paragraph("Collapsible student flair add-on approved by tier above (Society -> EB -> Core -> Member).", cell_style), Paragraph("Medium", cell_style)],
        [Paragraph("SF-08", cell_style), Paragraph("Offline Fallback &amp; Recovery", cell_style), Paragraph("MockStore localStorage resilience and React ErrorBoundary recovery screen.", cell_style), Paragraph("High", cell_style)],
    ]
    story.append(make_table(feat_rows, [48, 125, 272, 55]))
    story.append(Spacer(1, 10))

    story.append(Paragraph("3.2 &nbsp; User, Society &amp; Admin Activity Flows", h2_style))
    story.append(Image(fig4, width=460, height=150))
    story.append(Paragraph("Figure 3.1: Student End-to-End Discovery, Map Linking &amp; Schedule Flow", caption_style))
    story.append(Image(fig5, width=460, height=180))
    story.append(Paragraph("Figure 3.2: Official Society &amp; System Administrator Workflows", caption_style))
    story.append(PageBreak())

    # ==================== SECTION 4: SPECIFIC REQUIREMENTS ====================
    story.append(Paragraph("4 &nbsp; Specific Requirements", h1_style))
    story.append(Paragraph("4.1 &nbsp; Functional Requirements", h2_style))
    fr_rows = [
        [Paragraph("<b>ID</b>", cell_bold), Paragraph("<b>Requirement</b>", cell_bold), Paragraph("<b>Verification / System Behavior</b>", cell_bold)],
        [Paragraph("FR-01", cell_style), Paragraph("Unified &amp; Google Auth", cell_style), Paragraph("Authenticate via email/password or Google OAuth; resolve student/society/admin role automatically.", cell_style)],
        [Paragraph("FR-02", cell_style), Paragraph("Filters Dropdown", cell_style), Paragraph("Render compact Filters dropdown across 11 tags with active badge and Clear button.", cell_style)],
        [Paragraph("FR-03", cell_style), Paragraph("Discussions &amp; Upvotes", cell_style), Paragraph("Allow upvoting posts/comments and posting replies showing verified society flairs.", cell_style)],
        [Paragraph("FR-04", cell_style), Paragraph("Content Reporting", cell_style), Paragraph("Report button on PostCard &amp; comments submits reason/details into REPORTS store.", cell_style)],
        [Paragraph("FR-05", cell_style), Paragraph("Admin Review Queue", cell_style), Paragraph("Admin Dashboard displays Reported Content &amp; Approvals; supports Dismiss or Delete.", cell_style)],
        [Paragraph("FR-06", cell_style), Paragraph("Grouped Campus Map", cell_style), Paragraph("Leaflet CRS.Simple map with 90° toggle, zIndex overlay controls, and 15 cluster pins.", cell_style)],
        [Paragraph("FR-07", cell_style), Paragraph("Event-to-Place Linking", cell_style), Paragraph("Link existing or newly created events to any map pin from sidebar or BottomSheet.", cell_style)],
        [Paragraph("FR-08", cell_style), Paragraph("Saved Calendar &amp; Privacy", cell_style), Paragraph("Display Saved &amp; Registered Events on Profile; enforce Only Me / Close Friends / All Friends.", cell_style)],
        [Paragraph("FR-09", cell_style), Paragraph("Optional Society Flair", cell_style), Paragraph("Collapsible student flair add-on routed for level-above approval.", cell_style)],
        [Paragraph("FR-10", cell_style), Paragraph("Society Verification", cell_style), Paragraph("Collapsible Apply for Official Society Account accordion submitted to Admin queue.", cell_style)],
        [Paragraph("FR-11", cell_style), Paragraph("Account View Switcher", cell_style), Paragraph("View Website As switcher toggles Student, Society, and Admin views in real time.", cell_style)],
        [Paragraph("FR-12", cell_style), Paragraph("Offline &amp; Error Recovery", cell_style), Paragraph("MockStore fallback on API failure; ErrorBoundary catches rendering exceptions.", cell_style)],
    ]
    story.append(make_table(fr_rows, [48, 125, 327]))
    story.append(Spacer(1, 10))

    story.append(Paragraph("4.2 &nbsp; Non-Functional Requirements", h2_style))
    nfr_rows = [
        [Paragraph("<b>ID</b>", cell_bold), Paragraph("<b>Category</b>", cell_bold), Paragraph("<b>Target Specification</b>", cell_bold)],
        [Paragraph("NFR-01", cell_style), Paragraph("Performance", cell_style), Paragraph("FCP &lt;= 1.5s on 4G; gzipped JS bundle &lt; 250KB; filter/map updates &lt; 50ms; API &lt; 100ms.", cell_style)],
        [Paragraph("NFR-02", cell_style), Paragraph("Security", cell_style), Paragraph("bcrypt password hashing, signed HS256 JWTs, strict RBAC on Admin &amp; Society actions.", cell_style)],
        [Paragraph("NFR-03", cell_style), Paragraph("Privacy", cell_style), Paragraph("3-tier calendar visibility enforced prior to sharing peer schedule attendance.", cell_style)],
        [Paragraph("NFR-04", cell_style), Paragraph("Usability", cell_style), Paragraph("Responsive clean light aesthetic (#FFFFFF, #FF385C) across mobile and desktop viewports.", cell_style)],
        [Paragraph("NFR-05", cell_style), Paragraph("Reliability &amp; CI", cell_style), Paragraph("Offline MockStore fallback + green GitHub Actions CI (Vite build, Python check, MkDocs strict).", cell_style)],
    ]
    story.append(make_table(nfr_rows, [52, 95, 353]))
    story.append(PageBreak())

    # ==================== SECTION 5 & 6: CONSTRAINTS, RULES & FUTURE ====================
    story.append(Paragraph("5 &nbsp; Constraints, Assumptions &amp; Business Rules", h1_style))
    story.append(Paragraph("5.1 &nbsp; Technical, Institutional &amp; Operational Constraints", h2_style))
    story.append(Paragraph(
        "• <b>Static CRS.Simple Map Overlay:</b> Uses pre-calibrated static TIET campus map assets (1024x576 / 576x1024) instead of external tile APIs to prevent API outages and watermarks.<br/>"
        "• <b>Google OAuth Origin Constraint:</b> Live Google Sign-In requires a Google Cloud Web Client ID (VITE_GOOGLE_CLIENT_ID) authorized for the active origin.<br/>"
        "• <b>Async SQLAlchemy Dependencies:</b> FastAPI async engine strictly requires sqlalchemy[asyncio] and greenlet.<br/>"
        "• <b>Dual Frontend Tree Parity:</b> Updates in code/src must remain mirrored in code/client/src.<br/>"
        "• <b>Academic CI/CD Constraint:</b> Every commit to main must pass Vite build, Python module import verification, and strict MkDocs build.",
        body_style
    ))

    story.append(Paragraph("5.2 &nbsp; Assumptions &amp; Dependencies", h2_style))
    story.append(Paragraph(
        "Users authenticate primarily with @thapar.edu accounts, browser localStorage is available for offline MockStore fallback, "
        "and core dependencies include React 19, Vite, Leaflet, FastAPI, SQLAlchemy, and Google Identity Services.",
        body_style
    ))

    story.append(Paragraph("5.3 &nbsp; Business Rules", h2_style))
    story.append(Paragraph(
        "• Only verified Society Accounts (or Admin) may publish official Campus Buzz announcements.<br/>"
        "• Society flairs can only be approved by the hierarchy tier immediately above (Society Account -&gt; EB -&gt; Core/EC -&gt; Member).<br/>"
        "• Deleting a reported post or comment automatically marks matching pending reports as RESOLVED.",
        body_style
    ))

    story.append(Spacer(1, 10))
    story.append(Paragraph("6 &nbsp; Future Evolution", h1_style))
    story.append(Paragraph(
        "• <b>Native DB Persistence for Reports &amp; Event Links:</b> Store reports and linked_pin_id directly in PostgreSQL/SQLite tables.<br/>"
        "• <b>Campus Walking Pathfinding:</b> Graph shortest-path routing (Dijkstra/A*) across all 15 campus clusters.<br/>"
        "• <b>Web Push Notifications:</b> Real-time alerts for event reminders, flair approvals, and admin moderation actions.",
        body_style
    ))

    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"SRS PDF successfully generated at: {PDF_PATH}")


if __name__ == "__main__":
    build_pdf()
