param()

$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.IO.Compression.FileSystem

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$outputDir = Join-Path $root 'word-docs'
New-Item -ItemType Directory -Force -Path $outputDir | Out-Null

$sourceFiles = @(
  'CLIENT-QUOTE.md',
  'PROPOSAL-INVOICE-BREAKDOWN.md',
  'MONTHLY-MAINTENANCE-PACKAGE.md'
)

function ConvertTo-XmlEscaped {
  param([string]$Value)

  return [System.Security.SecurityElement]::Escape($Value)
}

function New-ParagraphXml {
  param(
    [string]$Text,
    [ValidateSet('title', 'heading1', 'heading2', 'normal')]
    [string]$Style = 'normal'
  )

  $escaped = ConvertTo-XmlEscaped $Text
  $styleXml = switch ($Style) {
    'title'    { '<w:pPr><w:pStyle w:val="Title"/></w:pPr>' }
    'heading1' { '<w:pPr><w:pStyle w:val="Heading1"/></w:pPr>' }
    'heading2' { '<w:pPr><w:pStyle w:val="Heading2"/></w:pPr>' }
    default    { '' }
  }

  return "<w:p>$styleXml<w:r><w:t xml:space=`"preserve`">$escaped</w:t></w:r></w:p>"
}

function Convert-MarkdownToWordXml {
  param([string[]]$Lines)

  $paragraphs = New-Object System.Collections.Generic.List[string]
  $titleUsed = $false

  foreach ($rawLine in $Lines) {
    $line = $rawLine.TrimEnd()

    if ([string]::IsNullOrWhiteSpace($line)) {
      $paragraphs.Add('<w:p/>')
      continue
    }

    if ($line.StartsWith('## ')) {
      $paragraphs.Add((New-ParagraphXml -Text $line.Substring(3) -Style 'heading2'))
      continue
    }

    if ($line.StartsWith('# ')) {
      $style = if (-not $titleUsed) { 'title' } else { 'heading1' }
      $titleUsed = $true
      $paragraphs.Add((New-ParagraphXml -Text $line.Substring(2) -Style $style))
      continue
    }

    if ($line.StartsWith('- ')) {
      $paragraphs.Add((New-ParagraphXml -Text ('• ' + $line.Substring(2)) -Style 'normal'))
      continue
    }

    $paragraphs.Add((New-ParagraphXml -Text $line -Style 'normal'))
  }

  return ($paragraphs -join '')
}

function New-ContentTypesXml {
  @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>
'@
}

function New-RootRelsXml {
  @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>
'@
}

function New-DocumentRelsXml {
  @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>
'@
}

function New-StylesXml {
  @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
    <w:rPr>
      <w:sz w:val="22"/>
      <w:szCs w:val="22"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/>
    <w:basedOn w:val="Normal"/>
    <w:qFormat/>
    <w:rPr>
      <w:b/>
      <w:sz w:val="32"/>
      <w:szCs w:val="32"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:qFormat/>
    <w:rPr>
      <w:b/>
      <w:sz w:val="28"/>
      <w:szCs w:val="28"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:basedOn w:val="Normal"/>
    <w:qFormat/>
    <w:rPr>
      <w:b/>
      <w:sz w:val="24"/>
      <w:szCs w:val="24"/>
    </w:rPr>
  </w:style>
</w:styles>
'@
}

function New-AppXml {
  @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"
            xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>Microsoft Office Word</Application>
</Properties>
'@
}

function New-CoreXml {
  param([string]$Title)

  $escapedTitle = ConvertTo-XmlEscaped $Title
  $timestamp = (Get-Date).ToUniversalTime().ToString("s") + "Z"

  @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
                   xmlns:dc="http://purl.org/dc/elements/1.1/"
                   xmlns:dcterms="http://purl.org/dc/terms/"
                   xmlns:dcmitype="http://purl.org/dc/dcmitype/"
                   xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>$escapedTitle</dc:title>
  <dc:creator>OpenAI Codex</dc:creator>
  <cp:lastModifiedBy>OpenAI Codex</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">$timestamp</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">$timestamp</dcterms:modified>
</cp:coreProperties>
"@
}

function Write-Utf8File {
  param(
    [string]$Path,
    [string]$Content
  )

  $utf8 = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllText($Path, $Content, $utf8)
}

foreach ($file in $sourceFiles) {
  $sourcePath = Join-Path $root $file
  if (!(Test-Path $sourcePath)) {
    throw "Missing source file: $sourcePath"
  }

  $baseName = [System.IO.Path]::GetFileNameWithoutExtension($file)
  $docxPath = Join-Path $outputDir ($baseName + '.docx')
  $tempDir = Join-Path ([System.IO.Path]::GetTempPath()) ("foundry-docx-" + [guid]::NewGuid().ToString('N'))

  New-Item -ItemType Directory -Force -Path $tempDir | Out-Null
  New-Item -ItemType Directory -Force -Path (Join-Path $tempDir '_rels') | Out-Null
  New-Item -ItemType Directory -Force -Path (Join-Path $tempDir 'word') | Out-Null
  New-Item -ItemType Directory -Force -Path (Join-Path $tempDir 'word\_rels') | Out-Null
  New-Item -ItemType Directory -Force -Path (Join-Path $tempDir 'docProps') | Out-Null

  $lines = Get-Content -Path $sourcePath
  $bodyXml = Convert-MarkdownToWordXml -Lines $lines

  $documentXml = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:wpc="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas"
            xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"
            xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
            xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"
            xmlns:v="urn:schemas-microsoft-com:vml"
            xmlns:wp14="http://schemas.microsoft.com/office/word/2010/wordprocessingDrawing"
            xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
            xmlns:w10="urn:schemas-microsoft-com:office:word"
            xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml"
            xmlns:wpg="http://schemas.microsoft.com/office/word/2010/wordprocessingGroup"
            xmlns:wpi="http://schemas.microsoft.com/office/word/2010/wordprocessingInk"
            xmlns:wne="http://schemas.microsoft.com/office/word/2006/wordml"
            xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"
            mc:Ignorable="w14 wp14">
  <w:body>
    $bodyXml
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>
"@

  Write-Utf8File -Path (Join-Path $tempDir '[Content_Types].xml') -Content (New-ContentTypesXml)
  Write-Utf8File -Path (Join-Path $tempDir '_rels\.rels') -Content (New-RootRelsXml)
  Write-Utf8File -Path (Join-Path $tempDir 'word\document.xml') -Content $documentXml
  Write-Utf8File -Path (Join-Path $tempDir 'word\styles.xml') -Content (New-StylesXml)
  Write-Utf8File -Path (Join-Path $tempDir 'word\_rels\document.xml.rels') -Content (New-DocumentRelsXml)
  Write-Utf8File -Path (Join-Path $tempDir 'docProps\app.xml') -Content (New-AppXml)
  Write-Utf8File -Path (Join-Path $tempDir 'docProps\core.xml') -Content (New-CoreXml -Title $baseName)

  if (Test-Path $docxPath) {
    try {
      Remove-Item $docxPath -Force
    } catch {
      $timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
      $docxPath = Join-Path $outputDir ($baseName + '-' + $timestamp + '.docx')
    }
  }

  [System.IO.Compression.ZipFile]::CreateFromDirectory($tempDir, $docxPath)
  Remove-Item -Path $tempDir -Recurse -Force
}

Write-Host "Created Word documents in: $outputDir"
