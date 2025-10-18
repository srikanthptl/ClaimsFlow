#!/usr/bin/env python3
"""
PDF Generator for AR Follow-Up Engine Requirements Document
Converts the markdown requirements to a professionally formatted PDF
"""

import markdown
from weasyprint import HTML, CSS
import os

def generate_pdf():
    # Read the markdown file
    with open('AR_Follow_Up_Engine_Requirements.md', 'r', encoding='utf-8') as f:
        markdown_content = f.read()
    
    # Convert markdown to HTML
    md = markdown.Markdown(extensions=['tables', 'codehilite', 'toc'])
    html_content = md.convert(markdown_content)
    
    # Create a complete HTML document with CSS styling
    full_html = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>AR Follow-Up Engine Requirements</title>
        <style>
            @page {{
                size: A4;
                margin: 2cm;
                @bottom-right {{
                    content: "Page " counter(page) " of " counter(pages);
                    font-size: 10px;
                    color: #666;
                }}
            }}
            
            body {{
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: none;
                margin: 0;
                padding: 0;
            }}
            
            h1 {{
                color: #2c3e50;
                border-bottom: 3px solid #3498db;
                padding-bottom: 10px;
                margin-top: 30px;
                page-break-before: auto;
            }}
            
            h2 {{
                color: #34495e;
                border-bottom: 2px solid #ecf0f1;
                padding-bottom: 5px;
                margin-top: 25px;
            }}
            
            h3 {{
                color: #2980b9;
                margin-top: 20px;
            }}
            
            h4 {{
                color: #8e44ad;
                margin-top: 15px;
            }}
            
            h5 {{
                color: #27ae60;
                margin-top: 12px;
            }}
            
            table {{
                border-collapse: collapse;
                width: 100%;
                margin: 15px 0;
            }}
            
            th, td {{
                border: 1px solid #ddd;
                padding: 8px;
                text-align: left;
            }}
            
            th {{
                background-color: #f8f9fa;
                font-weight: bold;
            }}
            
            code {{
                background-color: #f4f4f4;
                padding: 2px 4px;
                border-radius: 3px;
                font-family: 'Courier New', monospace;
            }}
            
            pre {{
                background-color: #f8f9fa;
                padding: 15px;
                border-radius: 5px;
                border-left: 4px solid #3498db;
                overflow-x: auto;
            }}
            
            ul, ol {{
                margin: 10px 0;
                padding-left: 25px;
            }}
            
            li {{
                margin: 5px 0;
            }}
            
            blockquote {{
                border-left: 4px solid #bdc3c7;
                margin: 15px 0;
                padding: 10px 15px;
                background-color: #f8f9fa;
            }}
            
            .section-break {{
                page-break-before: always;
            }}
            
            .highlight {{
                background-color: #fff3cd;
                padding: 10px;
                border-left: 4px solid #ffc107;
                margin: 15px 0;
            }}
            
            .footer {{
                text-align: center;
                color: #666;
                font-size: 10px;
                margin-top: 30px;
                border-top: 1px solid #eee;
                padding-top: 10px;
            }}
        </style>
    </head>
    <body>
        {html_content}
        <div class="footer">
            Generated from AR Follow-Up Engine Requirements Document<br>
            Healthcare RCM System - Technical Specifications
        </div>
    </body>
    </html>
    """
    
    # Generate PDF
    html_doc = HTML(string=full_html)
    pdf_file = 'AR_Follow_Up_Engine_Requirements.pdf'
    html_doc.write_pdf(pdf_file)
    
    print(f"✅ PDF generated successfully: {pdf_file}")
    return pdf_file

if __name__ == "__main__":
    generate_pdf()