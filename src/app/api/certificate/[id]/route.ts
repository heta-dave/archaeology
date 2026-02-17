import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { jsPDF } from 'jspdf';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Fetch artifact with certificate
        const artifact = await prisma.artifact.findUnique({
            where: { id },
            include: {
                certificate: {
                    include: {
                        verifier: {
                            select: { name: true }
                        }
                    }
                },
                owner: {
                    select: { name: true }
                }
            }
        });

        if (!artifact || !artifact.certificate) {
            return NextResponse.json(
                { error: 'Certificate not found' },
                { status: 404 }
            );
        }

        const cert = artifact.certificate;

        // Create PDF
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });

        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        // Background - cream color
        doc.setFillColor(250, 248, 245);
        doc.rect(0, 0, pageWidth, pageHeight, 'F');

        // Border
        doc.setDrawColor(212, 175, 55); // Gold
        doc.setLineWidth(0.5);
        doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

        // Header - Logo area
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text('ARTIFACT', 15, 20);
        doc.text('PRESERVATION', 15, 25);

        // Top right menu items
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('MARKET', pageWidth - 60, 20);
        doc.text('PORTFOLIO', pageWidth - 45, 20);
        doc.text('CERTIFICATE', pageWidth - 30, 20);
        doc.text('VALUATION', pageWidth - 15, 20);

        // Certificate number
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text(`# ${artifact.id.substring(0, 12).toUpperCase()}`, pageWidth - 50, 35);

        // Main Title
        doc.setFontSize(20);
        doc.setTextColor(80, 80, 80);
        doc.setFont('helvetica', 'normal');
        doc.text('CERTIFICATE OF AUTHENTICITY', pageWidth / 2, 50, { align: 'center' });

        // Subtitle with checkmark
        doc.setFontSize(11);
        doc.setTextColor(120, 120, 120);
        doc.text('This document hereby certifies the provenance and ownership of', pageWidth / 2, 65, { align: 'center' });

        // Artifact Title
        doc.setFontSize(18);
        doc.setTextColor(212, 175, 55); // Gold
        doc.setFont('helvetica', 'bold');
        const titleText = artifact.title.toUpperCase();
        doc.text(titleText, pageWidth / 2, 75, { align: 'center' });

        // Date range
        doc.setFontSize(10);
        doc.setTextColor(120, 120, 120);
        doc.setFont('helvetica', 'normal');
        const dateText = artifact.year ? `CIRCA ${artifact.year}` : 'DATE UNKNOWN';
        doc.text(dateText, pageWidth / 2, 82, { align: 'center' });

        // Main content area - two columns
        const leftCol = 25;
        const rightCol = pageWidth / 2 + 10;
        let yPos = 100;

        // Left Column - Origin
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text('ORIGIN', leftCol, yPos);
        doc.setFontSize(11);
        doc.setTextColor(80, 80, 80);
        doc.setFont('helvetica', 'bold');
        doc.text(artifact.culture || 'Unknown', leftCol, yPos + 6);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(120, 120, 120);
        doc.text(artifact.period || '', leftCol, yPos + 11);

        // Right Column - Material
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text('MATERIAL', rightCol, yPos);
        doc.setFontSize(11);
        doc.setTextColor(80, 80, 80);
        doc.setFont('helvetica', 'bold');
        doc.text(artifact.medium || 'Unknown', rightCol, yPos + 6);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(120, 120, 120);
        doc.text('Preserved Condition', rightCol, yPos + 11);

        yPos += 25;

        // Valuation
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text('VALUATION', leftCol, yPos);
        doc.setFontSize(14);
        doc.setTextColor(212, 175, 55); // Gold
        doc.setFont('helvetica', 'bold');
        const valuation = artifact.minBid ? `$${artifact.minBid.toLocaleString()}` : 'N/A';
        doc.text(valuation, leftCol, yPos + 7);
        doc.setFontSize(8);
        doc.setTextColor(120, 120, 120);
        doc.setFont('helvetica', 'normal');
        doc.text('as of this certificate', leftCol, yPos + 12);

        // Status
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text('STATUS', rightCol, yPos);
        doc.setFontSize(11);
        doc.setTextColor(76, 175, 80); // Green
        doc.setFont('helvetica', 'bold');
        doc.text('ACTIVE', rightCol, yPos + 7);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(120, 120, 120);
        doc.text('Verified', rightCol, yPos + 12);

        yPos += 30;

        // Divider line
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.3);
        doc.line(leftCol, yPos, pageWidth - 25, yPos);

        yPos += 10;

        // Details section
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text('ARTIFACT DETAILS', leftCol, yPos);

        yPos += 8;

        // Dimensions
        if (artifact.dimensions) {
            doc.setFontSize(9);
            doc.setTextColor(120, 120, 120);
            doc.text('Dimensions:', leftCol, yPos);
            doc.setTextColor(80, 80, 80);
            doc.text(artifact.dimensions, leftCol + 30, yPos);
            yPos += 6;
        }

        // Weight
        doc.setTextColor(120, 120, 120);
        doc.text('Weight:', leftCol, yPos);
        doc.setTextColor(80, 80, 80);
        doc.text('N/A', leftCol + 30, yPos);
        yPos += 6;

        // Condition
        doc.setTextColor(120, 120, 120);
        doc.text('Condition:', leftCol, yPos);
        doc.setTextColor(80, 80, 80);
        doc.text(cert.qualityGrade, leftCol + 30, yPos);

        yPos += 15;

        // Divider line
        doc.setDrawColor(200, 200, 200);
        doc.line(leftCol, yPos, pageWidth - 25, yPos);

        yPos += 10;

        // Authentication Scores
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text('AUTHENTICATION', leftCol, yPos);

        yPos += 8;

        // Score bars
        const barWidth = 60;
        const barHeight = 4;

        // Authenticity Score
        doc.setFontSize(9);
        doc.setTextColor(120, 120, 120);
        doc.text('Authenticity Confidence:', leftCol, yPos);
        doc.setTextColor(212, 175, 55);
        doc.setFont('helvetica', 'bold');
        doc.text(`${cert.authenticityScore}%`, leftCol + 50, yPos);

        // Progress bar
        doc.setFillColor(240, 240, 240);
        doc.rect(leftCol, yPos + 2, barWidth, barHeight, 'F');
        doc.setFillColor(212, 175, 55);
        doc.rect(leftCol, yPos + 2, (barWidth * cert.authenticityScore) / 100, barHeight, 'F');

        yPos += 10;

        // Health Score
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(120, 120, 120);
        doc.text('Structural Integrity:', leftCol, yPos);
        doc.setTextColor(76, 175, 80);
        doc.setFont('helvetica', 'bold');
        doc.text(`${cert.healthScore}%`, leftCol + 50, yPos);

        // Progress bar
        doc.setFillColor(240, 240, 240);
        doc.rect(leftCol, yPos + 2, barWidth, barHeight, 'F');
        doc.setFillColor(76, 175, 80);
        doc.rect(leftCol, yPos + 2, (barWidth * cert.healthScore) / 100, barHeight, 'F');

        yPos += 15;

        // Seal/Badge placeholder
        doc.setDrawColor(212, 175, 55);
        doc.setLineWidth(1);
        doc.circle(pageWidth - 35, yPos + 10, 12);
        doc.setFontSize(8);
        doc.setTextColor(212, 175, 55);
        doc.text('VERIFIED', pageWidth - 35, yPos + 8, { align: 'center' });
        doc.text('AUTHENTIC', pageWidth - 35, yPos + 13, { align: 'center' });

        // Legal Notice
        yPos = pageHeight - 60;
        doc.setFontSize(7);
        doc.setTextColor(150, 150, 150);
        doc.setFont('helvetica', 'normal');
        const legalText = 'This certificate is issued based on expert examination and scientific analysis. ' +
            'The authenticity assessment represents the professional opinion of certified experts ' +
            'and does not constitute an absolute guarantee.';
        const splitLegal = doc.splitTextToSize(legalText, pageWidth - 50);
        doc.text(splitLegal, leftCol, yPos);

        // Signature section
        yPos = pageHeight - 40;

        doc.setFontSize(16);
        doc.setTextColor(212, 175, 55);
        doc.setFont('helvetica', 'italic');
        const verifierName = cert.verifier?.name || 'Expert Verifier';
        doc.text(verifierName, pageWidth / 2, yPos, { align: 'center' });

        doc.setFontSize(8);
        doc.setTextColor(120, 120, 120);
        doc.setFont('helvetica', 'normal');
        doc.text('EXPERT VERIFIER', pageWidth / 2, yPos + 5, { align: 'center' });
        doc.text('ARTIFACT PRESERVATION SYSTEM', pageWidth / 2, yPos + 9, { align: 'center' });

        // Footer
        yPos = pageHeight - 20;
        doc.setFontSize(7);
        doc.setTextColor(180, 180, 180);
        doc.text('© 2024 ARTIFACT PRESERVATION SYSTEM', leftCol, yPos);
        doc.text('VERIFIED PARTNER', pageWidth / 2 - 10, yPos);
        doc.text('API ORIGINAL CONTENT', pageWidth / 2 + 20, yPos);
        doc.text('ARTIFACT OWNERSHIP BASED', pageWidth - 40, yPos);

        // Generate PDF as buffer
        const pdfBuffer = doc.output('arraybuffer');

        // Return PDF
        return new NextResponse(pdfBuffer, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="certificate-${artifact.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.pdf"`
            }
        });

    } catch (error) {
        console.error('PDF generation error:', error);
        return NextResponse.json(
            { error: 'Failed to generate certificate' },
            { status: 500 }
        );
    }
}
