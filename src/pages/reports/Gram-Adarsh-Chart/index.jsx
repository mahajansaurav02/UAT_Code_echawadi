import React, { useEffect, useRef, useState } from 'react';
import styles from './gramAdarshTakta.module.css';

import { Button, Card, Col, message, Row, Select, Form } from 'antd';
import URLS from '@/URLs/urls';
import useAxios from '@/components/eComponents/use-axios';
import VillageSelector from '@/components/eComponents/VillageSelector';
import { useModel, FormattedMessage, history } from 'umi';
import { useReactToPrint } from 'react-to-print';
import ReactHtmlTableToExcel from 'react-html-table-to-excel';

/* ------------------------------------------------------------------ */
/*  Report layout                                                      */
/* ------------------------------------------------------------------ */
const D = 4;

const fm = (id) => <FormattedMessage id={`gramAdarshTakta.${id}`} />;

const SECTIONS = [
  { kind: 'row', no: '1', label: 'वर्ष', field: 'revenueYear', isArea: false },
  { kind: 'row', no: '2', label: 'क्षेत्र (चौ. कि. मी. मध्ये)', field: 'villageTotalArea', isArea: true },
  { kind: 'row', no: '3', label: 'लोकसंख्या', field: 'villagePopulation', isArea: false },

  {
    kind: 'matrix',
    no: '4',
    title: 'खातेदारांची संख्या व त्यांच्या भोगवट्याखालील जमिनीचे क्षेत्र',
    head: ['संख्या', 'क्षेत्र'],
    isArea: true, // Indicating this matrix has area values
    rows: [
      { label: '2.023 हेक्टर पेक्षा जास्त', fields: ['khataCountAbove2023', 'khatedarBhogwataAreaGrater'] },
      { label: '2.023 हेक्टर पेक्षा कमी', fields: ['khataCountBelow2023', 'khatedarBhogwataAreaLess'] },
    ],
  },

  { kind: 'row', no: '5', label: 'भूमिहीन शेत मजुरांची संख्या', field: 'landlessFarmLaborers', isArea: false },
  { kind: 'row', no: '6', label: 'कारागिरांची संख्या', field: 'numberOfArtisans', isArea: false },

  {
    kind: 'group',
    no: '7',
    label: 'एकूण क्षेत्रफळ',
    isArea: true,
    items: [
      { label: 'बिंदुमाला', field: 'bindumalaArea' },
      { label: 'दुमाला', field: 'dumalaArea' },
      { label: 'एकूण', field: 'bindumalaDumalaTotalArea', total: true },
    ],
  },
  {
    kind: 'group',
    no: '8',
    label: 'लागवडयोग्य जमिनीचे क्षेत्र',
    isArea: true,
    items: [
      { label: 'खरीप', field: 'kharipArea' },
      { label: 'रब्बी', field: 'rabbiArea' },
      { label: 'एकूण', field: 'kharipRabbiTotalArea', total: true },
    ],
  },

  { kind: 'row', no: '9', label: 'अकृषिक वापराखालील जमिनीचे क्षेत्र', field: 'akrushik', isArea: true },
  { kind: 'row', no: '10', label: 'सरकारी पडीत जमिनीचे क्षेत्र', field: 'govPadikLandArea', isArea: true },
  { kind: 'row', no: '11', label: 'पडीक जमिनीचे क्षेत्र', field: 'padikLandArea', isArea: true },
  { kind: 'row', no: '12', label: 'पोट खराब जमिनीचे क्षेत्र', field: 'potkharabaArea', isArea: true },
  { kind: 'row', no: '13', label: 'गावठाणाचे क्षेत्र', field: 'gavthanArea', isArea: true },
  { kind: 'row', no: '14', label: 'वन जमिनीचे क्षेत्र', field: 'forestLandArea', isArea: true },
  { kind: 'row', no: '15', label: 'कुरणाचे क्षेत्र', field: 'kuranArea', isArea: true },
  { kind: 'row', no: '16', label: 'क्रीडांगणाखालील क्षेत्र', field: 'plargroundArea', isArea: true },
  {
    kind: 'row',
    no: '17',
    label: 'महसुलमाफ किंवा विशेषरित्या कमआकारी जमिनीचे क्षेत्र',
    field: 'mahsulmafOrKamakariLandArea',
    isArea: true,
  },
  { kind: 'row', no: '18', label: fm('encroachment'), field: 'areaUnderEncroachment', isArea: true },

  {
    kind: 'matrix',
    no: '19',
    title: fm('pramukhPike'),
    noHead: 'अ. क्र.',
    labelHead: 'पिकाचे नाव',
    head: ['बागायती (क्षेत्र)', 'कोरडवाहू (क्षेत्र)', 'इतर (क्षेत्र)', 'एकूण (क्षेत्र)'],
    zero: true,
    isArea: true, // All cells in this matrix are areas
    rows: (d) =>
      (d.cropAreas || []).map((c, i) => ({
        no: i + 1,
        label: c.cropName || `पीक ${i + 1}`,
        cells: [c.irrigationArea, c.koradwahuArea, c.otherArea, c.totalCropArea],
      })),
  },

  {
    kind: 'matrix',
    no: '20',
    title: fm('TotalJaminMahsul'),
    head: ['अ) चालू वर्षी केलेली वसूली', 'ब) मागील वर्षी केलेली वसूली'],
    rows: [
      { label: 'नियत', fields: ['agriTotalNiyatDemand', 'agriTotalNiyatDemandPrevious'] },
      { label: 'संकीर्ण', fields: ['agriTotalSankirnDemand', 'agriTotalSankirnDemandPrevious'] },
      { label: 'एकूण', fields: ['agriTotalDemand', 'agriTotalDemandPrevious'], total: true },
    ],
  },

  {
    kind: 'group',
    no: '21',
    label: fm('akrushakAkarniMagnichi'),
    items: [
      { label: 'चालू वर्ष', field: 'akrushakTotalDemand' },
      { label: 'मागील वर्ष', field: 'akrushakTotalDemandPrevious' },
    ],
  },

  {
    kind: 'matrix',
    no: '22',
    title: fm('etarMahsulMagani'),
    labelHead: 'उपकर / योजना',
    head: ['चालू वर्ष', 'मागील वर्ष'],
    // Changed to a function to calculate the total row dynamically
    rows: (d) => {
      const currentShikshan = Number(d.educationalCessCurrent) || 0;
      const currentRojgar = Number(d.employeeGuaranteeSchemeCurrent) || 0;
      const prevShikshan = Number(d.educationalCessPrevious) || 0;
      const prevRojgar = Number(d.employeeGuaranteeSchemePrevious) || 0;

      return [
        { 
          no: 'अ', 
          label: 'शिक्षण उपकर', 
          cells: [d.educationalCessCurrent, d.educationalCessPrevious] 
        },
        {
          no: 'ब',
          label: 'रोजगार हमी',
          cells: [d.employeeGuaranteeSchemeCurrent, d.employeeGuaranteeSchemePrevious],
        },
        { 
          no: '', 
          label: 'एकूण', 
          cells: [currentShikshan + currentRojgar, prevShikshan + prevRojgar], 
          total: true 
        },
      ];
    },
  },

  { kind: 'row', no: '23', label: fm('rainfall'), field: 'averageRainfall', isArea: true }, // Treating rainfall as area for decimal formatting

  {
    kind: 'matrix',
    no: '24',
    title: 'पाणी पुरवठ्याची साधने (Water Supply Resources)',
    labelHead: 'साधन (संख्या)',
    head: ['पिण्यासाठी', 'शेतीसाठी'],
    zero: true,
    rows: [
      { label: 'विहीर', fields: ['panipuravathaDrinkingWellCount', 'panipuravathaAgriWellCount'] },
      { label: 'नदी', fields: ['panipuravathaDrinkingRiverCount', 'panipuravathaAgriRiverCount'] },
      {
        label: 'विंधणविहीर',
        fields: ['panipuravathaDrinkingVindhanVihirCount', 'panipuravathaAgriVindhanVihirCount'],
      },
      { label: 'कालवा', fields: ['panipuravathaDrinkingKalwaCount', 'panipuravathaAgriKalwaCount'] },
      { label: 'तलाव', fields: ['panipuravathaDrinkingTalawCount', 'panipuravathaAgriTalawCount'] },
    ],
  },

  {
    kind: 'group',
    no: '25',
    label: fm('irrigationWells'),
    items: [
      { label: 'वापरात असलेल्या विहीरिंची संख्या', field: 'irrWellsUsed' },
      { label: 'वापरात नसलेल्या विहीरिंची संख्या', field: 'irrWellsUnused' },
    ],
  },

  { kind: 'row', no: '26', label: fm('bagayatJaminKshetra'), field: 'bagayatArea', isArea: true },

  {
    kind: 'matrix',
    no: '27',
    title: 'जलसिंचनाची साधने व क्षेत्रफळ (Water Irrigation Resources and Area)',
    labelHead: 'साधनाचे नाव',
    head: ['संख्या', 'क्षेत्रफळ (हेक्टर.आर)'],
    zero: true,
    isArea: true, // Indicates the cells in the 'क्षेत्रफळ' column should be formatted
    rows: [
      { no: '१', label: 'कालवे', fields: ['irrKalwaCount', 'irrKalwaArea'] },
      { no: '२', label: 'बांध', fields: ['irrBandhCount', 'irrBandhArea'] },
      { no: '३', label: 'विहिरी', fields: ['irrWellCount', 'irrWellArea'] },
      { no: 'अ', sub: true, label: 'मोटा', fields: ['irrWellMotaCount', 'irrWellMotaArea'] },
      { no: 'ब', sub: true, label: 'तेल इंजिन', fields: ['irrWellOilEnginCount', 'irrWellOilEnginArea'] },
      {
        no: 'क',
        sub: true,
        label: 'विजेवर मोटारी',
        fields: ['irrWellElectricMotarCount', 'irrWellElectricMotarArea'],
      },
      { no: 'ड', sub: true, label: 'उघरण जलसिंचन', fields: ['irrUgharanCount', 'irrUgharanArea'] },
      { no: 'ई', sub: true, label: 'पंप संच', fields: ['irrWellPumpSanchCount', 'irrWellPumpSanchArea'] },
      { no: '४', label: 'बुडकी', fields: ['irrBudkiCount', 'irrBudkiArea'] },
      { no: '५', label: 'इतर', fields: ['other_irrigation_count', 'otherIrrigation'] },
    ],
  },

  {
    kind: 'group',
    no: '28',
    label: fm('domesticAnimal'),
    items: [
      { label: 'शिंग असलेली', field: 'animalWithHorn' },
      { label: 'शिंग नसलेली', field: 'animalWithoutHorn' },
    ],
  },

  {
    // letters A, B, C… are generated from the row position
    kind: 'list',
    no: '29',
    title: 'सार्वजनिक आणि सहकारी संस्था',
    rows: [
      { label: fm('grampanchayat'), field: 'gramPanchayatOrGroupGramPanchayat' },
      { label: fm('panchayatSamiti'), field: 'panchayatCommittee' },
      { label: fm('nyaypanchyayct'), field: 'judiciary' },
      { label: fm('policeStation'), field: 'nearestPoliceStation' },
      { label: fm('postOffice'), field: 'postalOffice' },
      { label: fm('primarySchool'), field: 'primarySchool' },
      { label: fm('secondarySchool'), field: 'secondarySchool' },
      // TODO: original code reads `secondarySchool` here too – point this at the madhyamik field
      { label: fm('madhyamikSchool'), field: 'secondarySchool' },
      { label: fm('colleges'), field: 'college' },
      { label: fm('hospitals'), field: 'publicHospital' },
      { label: fm('transportations'), field: 'transport' },
      { label: fm('GovOrg'), field: 'coOrganization' },
      { label: fm('CooperativeFactories'), field: 'coOperativeFactories' },
      { label: fm('NearestRailwayStationandDistance'), field: 'nearestRailwayStation' },
      { label: fm('eSevakendra'), field: 'total_eseva_kendra' },
    ],
  },

  { kind: 'row', no: '30', label: fm('rashanshop'), field: 'rashanShopCount' },
  { kind: 'row', no: '31', label: fm('Sarpanch'), field: 'sarpanchName' },
  { kind: 'row', no: '32', label: fm('PolicePatil'), field: 'policePatilName' },
  { kind: 'row', no: '33', label: fm('kotval'), field: 'kotwalName' },
];

/* ------------------------------------------------------------------ */
/*  Rendering helpers                                                  */
/* ------------------------------------------------------------------ */
const cx = (...c) => c.filter(Boolean).join(' ');
const isEmpty = (v) => v === null || v === undefined || v === '';

// Helper to format Area and Rainfall specifically
const formatNumber = (val) => {
  if (isEmpty(val)) return val; // Let Val component handle missing values
  const num = Number(val);
  if (isNaN(num)) return val;
  // Will format 121 to "121.00" and 121.1 to "121.10"
  return num.toFixed(2);
};

// Missing value → faint dash (or 0 where the original report showed 0)
const Val = ({ v, zero, isArea }) => {
  if (isEmpty(v)) {
    return zero ? <>0.00</> : <span className={styles.empty}>—</span>;
  }
  return <>{isArea ? formatNumber(v) : v}</>;
};

const Band = ({ no, title }) => (
  <tr className={styles.band}>
    <td colSpan={D + 2}>
      {no && <span className={styles.bandNo}>{no}</span>}
      {title}
    </td>
  </tr>
);

const renderSection = (s, d, i) => {
  switch (s.kind) {
    // single label → single value
    case 'row':
      return (
        <tr key={i} className={styles.row}>
          <td className={styles.no}>{s.no}</td>
          <td className={styles.label}>{s.label}</td>
          <td className={styles.value} colSpan={D}>
            <Val v={d[s.field]} isArea={s.isArea} />
          </td>
        </tr>
      );

    // one label spanning several sub-label → value rows
    case 'group':
      return (
        <React.Fragment key={i}>
          {s.items.map((it, j) => (
            <tr key={j} className={cx(styles.row, it.total && styles.totalRow)}>
              {j === 0 && (
                <>
                  <td className={styles.no} rowSpan={s.items.length}>
                    {s.no}
                  </td>
                  <td className={styles.label} rowSpan={s.items.length}>
                    {s.label}
                  </td>
                </>
              )}
              <td className={cx(styles.subLabel, it.total && styles.total)} colSpan={D / 2}>
                {it.label}
              </td>
              <td className={cx(styles.value, it.total && styles.total)} colSpan={D / 2}>
                <Val v={d[it.field]} isArea={s.isArea} />
              </td>
            </tr>
          ))}
        </React.Fragment>
      );

    // band + lettered (A, B, C…) rows
    case 'list':
      return (
        <React.Fragment key={i}>
          <Band no={s.no} title={s.title} />
          {s.rows.map((r, j) => (
            <tr key={j} className={styles.row}>
              <td className={cx(styles.no, styles.subNo)}>{String.fromCharCode(65 + j)}</td>
              <td className={styles.label}>{r.label}</td>
              <td className={styles.value} colSpan={D}>
                <Val v={d[r.field]} />
              </td>
            </tr>
          ))}
        </React.Fragment>
      );

    // band + column heads + rows of values
    case 'matrix': {
      const span = D / s.head.length;
      const rows =
        typeof s.rows === 'function'
          ? s.rows(d)
          : s.rows.map((r) => ({ ...r, cells: r.fields.map((f) => d[f]) }));

      return (
        <React.Fragment key={i}>
          <Band no={s.no} title={s.title} />
          <tr className={styles.colHead}>
            <th>{s.noHead || ''}</th>
            <th>{s.labelHead || 'तपशील'}</th>
            {s.head.map((h) => (
              <th key={h} colSpan={span}>
                {h}
              </th>
            ))}
          </tr>
          {rows.length === 0 ? (
            <tr className={styles.row}>
              <td colSpan={D + 2} className={styles.empty} style={{ textAlign: 'center' }}>
                No data available
              </td>
            </tr>
          ) : (
            rows.map((r, j) => (
              <tr
                key={j}
                className={cx(styles.row, r.sub && styles.subRow, r.total && styles.totalRow)}
              >
                <td className={cx(styles.no, r.sub && styles.subNo)}>{r.no}</td>
                <td className={styles.label}>{r.label}</td>
                {r.cells.map((c, k) => {
                  // For Section 27, the 0th index is count (not area), 1st index is area.
                  // For other matrices with isArea=true, all cells are treated as area.
                  let cellIsArea = s.isArea;
                  if (s.no === '27') {
                    cellIsArea = k === 1; 
                  }

                  return (
                    <td key={k} className={styles.cell} colSpan={span}>
                      <Val v={c} zero={s.zero} isArea={cellIsArea} />
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </React.Fragment>
      );
    }

    default:
      return null;
  }
};

/* ------------------------------------------------------------------ */
/*  Printable report                                                   */
/* ------------------------------------------------------------------ */
const ComponentToPrint = React.forwardRef(
  ({ village, taluka, district, data, onDownloadPdf, pdfLoading }, ref) => {
  const d = data || {};

  return (
    <div style={{ padding: 13 }} ref={ref}>
      <div className={styles.sheet}>
        <div className={cx(styles.toolbar, styles.noPrint)} data-html2canvas-ignore="true">
          <button
            type="button"
            className={styles.actionBtn}
            onClick={onDownloadPdf}
            disabled={pdfLoading}
          >
            {pdfLoading ? 'Preparing PDF…' : 'Download as PDF'}
          </button>
          <ReactHtmlTableToExcel
            id="test-table-xls-button"
            className={styles.actionBtn}
            table="table-to-xls"
            filename="Reportxls"
            sheet="tablexls"
            buttonText="Download as XLS"
          />
        </div>

        <div className={styles.scroll}>
          <table id="table-to-xls" className={styles.table}>
            <colgroup>
              <col style={{ width: 64 }} />
              <col style={{ width: '32%' }} />
              <col />
              <col />
              <col />
              <col />
            </colgroup>

            <thead>
              <tr>
                <th colSpan={D + 2} className={styles.title}>
                  <h2>{fm('heading')}</h2>
                </th>
              </tr>
              <tr className={styles.metaRow}>
                <th colSpan={2}>
                  <span className={styles.metaKey}>गाव</span>
                  <span className={styles.metaVal}>{village || '—'}</span>
                </th>
                <th colSpan={2}>
                  <span className={styles.metaKey}>तालुका</span>
                  <span className={styles.metaVal}>{taluka || '—'}</span>
                </th>
                <th colSpan={2}>
                  <span className={styles.metaKey}>जिल्हा</span>
                  <span className={styles.metaVal}>{district || '—'}</span>
                </th>
              </tr>
            </thead>

            <tbody>{SECTIONS.map((s, i) => renderSection(s, d, i))}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
});
ComponentToPrint.displayName = 'ComponentToPrint';

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
function GramAdarshTakta() {
  const { sendRequest } = useAxios();
  const componentRef = useRef();

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
  });

  const backToHomeButton = () => {
    history.push({ pathname: '/homepage' });
  };

  const { districtName, talukaName, villageData } = useModel('details');
  const [textVillage, setTextVillage] = useState();
  const [codeVillage, setCodeVillage] = useState('');
  const [isNirank, setIsNirank] = useState(false);
  const [revenueYear, setRevenueYear] = useState('2026-27');
  const [revenueYearForVillage, setRevenueYearForVillage] = useState();
  const [data, setData] = useState({});
  const [pdfLoading, setPdfLoading] = useState(false);

  useEffect(() => {
    setCodeVillage(villageData[0]?.cCode);
    getRevenueYear();
  }, []);

  const onYearChange = (value) => {
    setRevenueYear(value);
  };

  const getRevenueYear = async () => {
    sendRequest(`${URLS.BaseURL}/revenueYear/getRevenueYearData`, 'GET', null, (res) => {
      setRevenueYearForVillage(
        res.data.revenueYearData.map((row) => ({
          label: row.revenueYear,
          value: row.revenueYear,
        })),
      );
    });
  };

  const getDataForForm4 = async () => {
    const villageData1 = JSON.parse(localStorage.getItem('villageData1'));
    const cCode = villageData1[0]?.cCode;

    if (!cCode) {
      message.info('Please Select Village');
      return;
    }

    try {
      sendRequest(
        `${URLS.BaseURL}/gramAdarshTakta/getAllGramAdarshTakaDataBycCode/${cCode}`,
        'GET',
        null,
        (response) => {
          const formData = response?.data?.[0];
          if (formData) {
            setData(formData);
            message.success('Records Fetched!');
          } else {
            message.warning('No data found.');
            setData(null);
          }
        },
        (error) => {
          console.error('Failed to fetch data:', error);
          message.error('Failed to fetch records.');
          setData(null);
        },
      );
    } catch (error) {
      console.error('Error:', error);
      message.error('An error occurred while fetching data');
      setData(null);
    }
  };

  // html2pdf.js rasterises the rendered sheet, so Marathi (Devanagari) text and the
  // table design come out exactly as on screen. Loaded on click to keep the bundle small.
  const handleDownloadPdf = async () => {
    if (!data || Object.keys(data).length === 0) {
      message.info('Please fetch the data first');
      return;
    }
    if (!componentRef.current) return;

    const safe = (s) => String(s || '').replace(/[\\/:*?"<>|\s]+/g, '_');

    setPdfLoading(true);
    try {
      const mod = await import('html2pdf.js');
      const html2pdf = mod.default || mod;

      await html2pdf()
        .set({
          margin: [8, 8, 8, 8], // mm
          filename: `GramAdarshTakta_${safe(textVillage)}_${safe(revenueYear)}.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' },
          pagebreak: { mode: ['css', 'legacy'], avoid: 'tr' },
        })
        .from(componentRef.current)
        .save();

      message.success('PDF downloaded');
    } catch (error) {
      console.error('PDF export failed:', error);
      message.error('Failed to generate PDF');
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div>
      <Card>
        <h1 style={{ textAlign: 'center' }}>
          <FormattedMessage id="gramAdarshTakta.heading" />
        </h1>
        <div style={{ padding: 10 }}>
          <Button type="primary" onClick={handlePrint}>
            <FormattedMessage id="formLanguage.button.print" />
          </Button>
          <Button style={{ float: 'right' }} onClick={backToHomeButton} type="primary">
            <FormattedMessage id="formLanguage.form.backhomeButton" />
          </Button>
        </div>
        <Row style={{ marginBottom: 10, padding: 10 }}>
          <Col span={19}>
            <VillageSelector
              pageType="withoutYear"
              setCodeVillage={setCodeVillage}
              setTextForVillage={setTextVillage}
              onVillageChange={() => {}}
              yearChange={setRevenueYear}
              setIsNirank={setIsNirank}
            />
          </Col>
          <Col xl={5} lg={5} md={24} sm={24} xs={24}>
            <Form.Item
              style={{ marginTop: 10 }}
              labelCol={{ lg: 12 }}
              wrapperCol={{ lg: 12 }}
              label={<FormattedMessage id="villageSelector.label.revenueYear" />}
            >
              <Select
                options={revenueYearForVillage}
                value={revenueYear}
                placeholder={'महसूल वर्ष'}
                onChange={onYearChange}
              />
            </Form.Item>
          </Col>
        </Row>
        <Button
          onClick={() => {
            if (textVillage == null) {
              message.info('Please Select Village');
            } else if (revenueYear == null) {
              message.info('Please Select Revenue Year');
            }
            getDataForForm4();
          }}
          type="primary"
        >
          <FormattedMessage id="formLanguage.form.getData" />
        </Button>
      </Card>

      <ComponentToPrint
        ref={componentRef}
        village={textVillage}
        taluka={talukaName}
        district={districtName}
        data={data}
        onDownloadPdf={handleDownloadPdf}
        pdfLoading={pdfLoading}
      />
    </div>
  );
}

export default GramAdarshTakta;