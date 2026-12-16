import {
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  message,
  Row,
  Select,
  Space,
  Steps,
  Table,
  Tooltip,
  Typography,
} from 'antd';
import VillageSelector from '@/components/eComponents/VillageSelector';

import React, { useEffect, useState } from 'react';
import { FormattedMessage } from 'umi';
import moment from 'moment';
import useAxios from '@/components/eComponents/use-axios';
import URLS from '@/URLs/urls';
import { useHistory, useLocation } from 'react-router';
import { useModel } from 'umi';
import KeyPressEvents from '@/util/KeyPressEvents';
import { InfoCircleOutlined, MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';

import { useForm } from 'antd/es/form/Form';

const { Step } = Steps;

function GramAdarshChart() {
  const [currentStep, setCurrentStep] = useState(0);
  const [codeVillage, setCodeVillage] = useState('');
  const [textVillage, setTextVillage] = useState('');
  const [revenueYear, setRevenueYear] = useState('2026-27');
  const [textForVillage, setTextForVillage] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const [noOfList, setNoOfList] = useState();
  const [villageSaja, setVillageSaja] = useState([]);
  const [villageSajjaCode, setVillageSajjaCode] = useState();
  const [villageSajjaName, setVillageSajjaName] = useState();
  const [village, setVillage] = useState([]);
  const [dataSoruce, setDataSource] = useState([]);
  const [isNirank, setIsNirank] = useState(false);
  const [mahsulMagniAll, setMahsulMagniAll] = useState({
    current: { niyat: 0, sankirn: 0, total: 0 },
    previous: { niyat: 0, sankirn: 0, total: 0 },
  });

  // === EDIT FEATURE: track existing record id ===
  const [editId, setEditId] = useState(null);
  const [existingData, setExistingData] = useState(null);
  // ===========================================

  const [itaritarmaganiData, setItaritarmaganiData] = useState({
    current: { shikshanupkar: 0, rojgarhami: 0 },
    previous: { shikshanupkar: 0, rojgarhami: 0 },
  });
  const [wellsData, setWellsData] = useState([
    { label: 'जलसिंचन विहीरिंची संख्या', inuse: '', notInUse: '' },
  ]);

  const [akrushakData, setAkrushakData] = useState([
    { label: 'अकृषिक आकारणीची एकूण मागणी', chaluVarsh: '', maghilVarsh: '' },
  ]);

  // State-driven Water Supply Resources table data
  const [waterSupplyData, setWaterSupplyData] = useState({
    '1': { wellsNo: 0, riverNo: 0, tubewellsNo: 0, kalvaNo: 0, talaavNo: 0 },
    '2': { wellsNo: 0, riverNo: 0, tubewellsNo: 0, kalvaNo: 0, talaavNo: 0 },
  });

  const [VillageCCode1, setVillageCCode1] = useState();
  const [totalAmountPrevious, setTotalAmountPrevious] = useState();

  const [landTypes] = useState([
    { key: 'kharip', label: 'खरीप', payloadKey: 'kharipArea' },
    { key: 'rabbi', label: 'रबी', payloadKey: 'rabbiArea' },
    { key: 'total', label: 'एकूण', payloadKey: 'kharipRabbiTotalArea' },
  ]);

  const [khsetrafalArea, setKhsetrafalArea] = useState({
    bindumalaArea: '',
    dumalaArea: '',
    totalArea: '',
  });

  const [khatedarKshetra, setKhatedarKshetra] = useState({
    entries: [
      { khatedarSankhya: '', kshetra: '' },
      { khatedarSankhya: '', kshetra: '' },
    ],
  });

  const { sendRequest } = useAxios();
  const {
    servarthId,
    districtCode,
    talukaCode,
    districtName,
    talukaName,
    desig,
    villageData,
    villageName,
  } = useModel('details');
  const modul = useModel('details');
  const [form15] = Form.useForm();
  const [form] = useForm();
  const [formAnimal] = Form.useForm();
  const [jalsinchanForm] = Form.useForm();
  const [cropData, setCropData] = useState([]);

  let history = useHistory();
  const location = useLocation();
  const Khatedarlabels = [
    '(अ) २.०२३ हेक्टरपेक्षा कमी ( म्हणजेच ५ एकरांपेक्षा कमी) जमीन धारण करणारे.',
    '(ब) २.०२३ हेक्टरपेक्षा जास्त (म्हणजेच ५ एकरापेक्षा अधिक) जमीन धारण करणारे.',
  ];

  useEffect(() => {
    const result = villageData.filter(
      (thing, index, self) =>
        index ===
        self.findIndex((t) => t.sajjaName === thing.sajjaName && t.sajjaCode === thing.sajjaCode),
    );
    setVillageSaja(
      result?.map((row) => ({
        label: row.sajjaName,
        value: row.sajjaCode,
      })),
    );
    const villageData1 = JSON.parse(localStorage.getItem('villageData1'));
    if (villageData1 && villageData1.length > 0) {
      const cCode = villageData1[0]?.cCode;
      setVillageCCode1(villageData1[0].cCode);
      fetchExistingRecord(cCode);
    }
  }, []);

  // === EDIT FEATURE: fetch existing record and populate ===
  const fetchExistingRecord = async (cCode) => {
    setIsLoading(true);
    sendRequest(
      `${URLS.BaseURL}/gramAdarshTakta/getAllGramAdarshTakaDataBycCode/${cCode}`,
      'GET',
      null,
      (res) => {
        setIsLoading(false);
        if (res.status == 200 && Array.isArray(res.data) && res.data.length > 0) {
          const record = res.data[0];
          setExistingData(record);
          setEditId(record.id);
          populateFormWithExisting(record);
        } else {
          getAllTaxCalculationBycCode(cCode);
          getForestAndGaothanKshetra(cCode);
          getAkrushakAndPothkhrabAreaByccode(cCode);
          getKhatedarCountAndBelowArea(cCode);
          getMahsulMafKshetra(cCode);
          getJalSInchanWellData(cCode);
          getBindumalaAndDumalaAreas(cCode);
          getKuranandBagayatAreas(cCode);
        }
      },
      (err) => {
        setIsLoading(false);
        getAllTaxCalculationBycCode(cCode);
        getForestAndGaothanKshetra(cCode);
        getAkrushakAndPothkhrabAreaByccode(cCode);
        getKhatedarCountAndBelowArea(cCode);
        getMahsulMafKshetra(cCode);
        getJalSInchanWellData(cCode);
        getBindumalaAndDumalaAreas(cCode);
        getKuranandBagayatAreas(cCode);
      },
    );
  };

  const populateFormWithExisting = (record) => {
    // --- Step 1: land & area fields in form15 ---
    form15.setFieldsValue({
      area: record.villageTotalArea?.toString() ?? '',
      playgroundArea: record.plargroundArea?.toString() ?? '',
      encroachmentArea: record.areaUnderEncroachment?.toString() ?? '',
      sarkariPaditKshetra: record.govPadikLandArea?.toString() ?? '',
      padikKshetra: record.padikLandArea?.toString() ?? '',
      potKharabKshetra: record.potkharabaArea?.toString() ?? '',
      mahsulMafKshetra: record.mahsulmafOrKamakariLandArea?.toString() ?? '',
      kuranArea: record.kuranArea?.toString() ?? '',
      akrushakArea: record.akrushik?.toString() ?? '',
      gavthanKshetra: record.gavthanArea?.toString() ?? '',
      vanJaminKshetra: record.forestLandArea?.toString() ?? '',
      bagayatJaminKshetra: record.bagayatArea?.toString() ?? '',
    });

    // khatedar
    setKhatedarKshetra({
      entries: [
        {
          khatedarSankhya: record.khatedarBhogwataCountless?.toString() ?? '',
          kshetra: record.khatedarBhogwataAreaLess?.toString() ?? '',
        },
        {
          khatedarSankhya: record.khatedarBhogwataCountGrater?.toString() ?? '',
          kshetra: record.khatedarBhogwataAreaGrater?.toString() ?? '',
        },
      ],
    });

    // land table (kharip / rabbi / total)
    form.setFieldsValue({
      land_kharip: record.kharipArea,
      land_rabbi: record.rabbiArea,
      land_total: record.kharipRabbiTotalArea,
    });

    // jalsinchan table counts + hectares
    const jalsinchanValues = {
      '1': { number: record.irrKalwaCount || 0, hectare: record.irrKalwaArea || 0 },
      '2': { number: record.irrBandhCount || 0, hectare: record.irrBandhArea || 0 },
      '3': { number: record.irrWellCount || 0, hectare: record.irrWellArea || 0 },
      '3a': { number: record.irrWellMotaCount || 0, hectare: record.irrWellMotaArea || 0 },
      '3b': { number: record.irrWellOilEnginCount || 0, hectare: record.irrWellOilEnginArea || 0 },
      '3c': { number: record.irrWellElectricMotarCount || 0, hectare: record.irrWellElectricMotarArea || 0 },
      '3d': { number: record.irrUgharanCount || 0, hectare: record.irrUgharanArea || 0 },
      '3e': { number: record.irrWellPumpSanchCount || 0, hectare: record.irrWellPumpSanchArea || 0 },
      '4': { number: record.irrBudkiCount || 0, hectare: record.irrBudkiArea || 0 },
      '5': { number: record.other_irrigation_count || 0, hectare: record.otherIrrigation || 0 },
    };
    jalsinchanForm.setFieldsValue(jalsinchanValues);

    // bindumala / dumala (state + table)
    setKhsetrafalArea({
      bindumalaArea: record.bindumalaArea,
      dumalaArea: record.dumalaArea,
      totalArea: record.bindumalaDumalaTotalArea,
    });

    // --- Step 2: mahsul magni ---
    setMahsulMagniAll({
      current: {
        niyat: record.agriTotalNiyatDemand || 0,
        sankirn: record.agriTotalSankirnDemand || 0,
        total: record.agriTotalDemand || 0,
      },
      previous: {
        niyat: record.agriTotalNiyatDemandPrevious || 0,
        sankirn: record.agriTotalSankirnDemandPrevious || 0,
        total: record.agriTotalDemandPrevious || 0,
      },
    });

    setItaritarmaganiData({
      current: {
        shikshanupkar: record.educationalCessCurrent || 0,
        rojgarhami: record.employeeGuaranteeSchemeCurrent || 0,
      },
      previous: {
        shikshanupkar: record.educationalCessPrevious || 0,
        rojgarhami: record.employeeGuaranteeSchemePrevious || 0,
      },
    });

    setAkrushakData([
      {
        label: 'अकृषिक आकारणीची एकूण मागणी',
        chaluVarsh: record.akrushakTotalDemand,
        maghilVarsh: record.akrushakTotalDemandPrevious,
      },
    ]);

    // --- Step 3: population, workers, animals, wells ---
    const male = record.malePopulation?.toString() ?? '';
    const female = record.femalePopulation?.toString() ?? '';
    const total =
      record.villagePopulation?.toString() ??
      ((parseInt(male) || 0) + (parseInt(female) || 0)).toString();

    form15.setFieldsValue({
      malePopulation: male,
      femalePopulation: female,
      totalPopulation: total,
      landlessworkers: record.landlessFarmLaborers?.toString() ?? '',
      craftsmenno: record.numberOfArtisans?.toString() ?? '',
    });

    formAnimal.setFieldsValue({
      animalWithHorn: record.animalWithHorn,
      animalWithoutHorn: record.animalWithoutHorn,
    });

    setWellsData([
      {
        label: 'जलसिंचन विहीरिंची संख्या',
        inuse: record.irrWellsUsed,
        notInUse: record.irrWellsUnused,
      },
    ]);

    // vadyanchi list
    if (record.wadaInformationList && record.wadaInformationList.length > 0) {
      form.setFieldsValue({
        vadyanchiList: record.wadaInformationList.map((w) => ({
          nave: w.wadaName,
          loksankhya: w.wadaPopulation?.toString() ?? '',
        })),
      });
    }

    // --- Step 4: resources & crops ---
    form15.setFieldsValue({
      waterResoursesnos: record.drinkingWaterResourceCount?.toString() ?? '',
      rainfall: record.averageRainfall?.toString() ?? '',
    });

    // populate state for Water Supply Resources
    setWaterSupplyData({
      '1': {
        wellsNo: record.panipuravathaDrinkingWellCount ?? 0,
        riverNo: record.panipuravathaDrinkingRiverCount ?? 0,
        tubewellsNo: record.panipuravathaDrinkingVindhanVihirCount ?? 0,
        kalvaNo: record.panipuravathaDrinkingKalwaCount ?? 0,
        talaavNo: record.panipuravathaDrinkingTalawCount ?? 0,
      },
      '2': {
        wellsNo: record.panipuravathaAgriWellCount ?? 0,
        riverNo: record.panipuravathaAgriRiverCount ?? 0,
        tubewellsNo: record.panipuravathaAgriVindhanVihirCount ?? 0,
        kalvaNo: record.panipuravathaAgriKalwaCount ?? 0,
        talaavNo: record.panipuravathaAgriTalawCount ?? 0,
      },
    });

    // crops
    if (record.cropAreas && record.cropAreas.length > 0) {
      const cropsList = ['भात', 'खरीप ज्वारी', 'रबी ज्वारी', 'गहू', 'भुईमूग', 'ऊस', 'कडधान्य', 'इतर पिके'];
      const newCropData = cropsList.map((cropName) => {
        const found = record.cropAreas.find(
          (c) => c.cropName.replace(/\s/g, '') === cropName.replace(/\s/g, ''),
        );
        if (found) {
          return {
            jalashay: { hectare: found.irrigationArea || 0 },
            koradahu: { hectare: found.koradwahuArea || 0 },
            itar: { hectare: found.otherArea || 0 },
            total: { hectare: found.totalCropArea || 0 },
          };
        }
        return {
          jalashay: { hectare: 0 },
          koradahu: { hectare: 0 },
          itar: { hectare: 0 },
          total: { hectare: 0 },
        };
      });
      setCropData(newCropData);
    }

    // --- Step 5: public / co-op institutions ---
    form15.setFieldsValue({
      grampanchayat: record.gramPanchayatOrGroupGramPanchayat?.toString() ?? '',
      panchayatSamiti: record.panchayatCommittee?.toString() ?? '',
      nyaypanchyayct: record.judiciary?.toString() ?? '',
      GovOrg: record.coOrganization?.toString() ?? '',
      eSevakendraNos: record.total_eseva_kendra?.toString() ?? '',
      policeStation: record.nearestPoliceStation?.toString() ?? '',
      postOffice: record.postalOffice?.toString() ?? '',
      primarySchool: record.primarySchool?.toString() ?? '',
      secondarySchool: record.secondarySchool?.toString() ?? '',
      madhyamikSchool: record.secondarySchool?.toString() ?? '',
      colleges: record.college?.toString() ?? '',
      transportations: record.transport?.toString() ?? '',
      CooperativeFactories: record.coOperativeFactories?.toString() ?? '',
      hospitals: record.publicHospital?.toString() ?? '',
      rashanshop: record.rashanShopCount?.toString() ?? '',
      NearestRailwayStationandDistance: record.railwayStationDistanceFromVillage?.toString() ?? '',
      sarpanch: record.sarpanchName?.toString() ?? '',
      PolicePatil: record.policePatilName?.toString() ?? '',
      kotval: record.kotwalName?.toString() ?? '',
    });
  };
  // =====================================================================

  const handleOnChange = (value, event) => {
    setVillageSajjaCode(value);
    setVillageSajjaName(event.label);
  };

  const handleChangeForList = (e) => {
    setNoOfList(e);
  };

  // State handler for Water Supply Resources table
  const handleWaterSupplyChange = (rowKey, field, value) => {
    setWaterSupplyData((prev) => ({
      ...prev,
      [rowKey]: {
        ...prev[rowKey],
        [field]: value ?? 0,
      },
    }));
  };

  const getAllTaxCalculationBycCode = async (cCode) => {
    sendRequest(
      `${URLS.BaseURL}/gramAdarshTakta/getAllTaxCalculationBycCode?ccode=${cCode}`,
      'GET',
      null,
      (res) => {
        if (res.status == 200) {
          setMahsulMagniAll({
            current: {
              niyat: res.data.bidumalaNiyatCurrent || 0,
              sankirn: res.data.sankirnCurrent || 0,
              total: res.data.totalAmountCurrent || 0,
            },
            previous: {
              niyat: res.data.bidumalaNiyatPrevious || 0,
              sankirn: res.data.sankirnPrevious || 0,
              total: res.data.totalAmountPrevious || 0,
            },
          });

          setItaritarmaganiData({
            current: {
              shikshanupkar: res.data.educationalCessCurrent,
              rojgarhami: res.data.employeeGuaranteeSchemeCurrent,
            },
            previous: {
              shikshanupkar: res.data.educationalCessPrevious,
              rojgarhami: res.data.employeeGuaranteeSchemePrevious,
            },
          });
          setAkrushakData([
            {
              label: 'अकृषिक आकारणीची एकूण मागणी',
              chaluVarsh: res.data.akrushakCurrent,
              maghilVarsh: res.data.akrushakPrevious,
            },
          ]);

          setTotalAmountPrevious(res.data.totalAmountPrevious);
          setIsLoading(false);
        }
      },
      (err) => {
        setIsLoading(false);
      },
    );
  };

  const getForestAndGaothanKshetra = async (cCode) => {
    sendRequest(
      `${URLS.BaseURL}/gramAdarshTakta/getForestAndGaothanKshetra?cCode=${cCode}`,
      'GET',
      null,
      (res) => {
        if (res.status == 200) {
          form15.setFieldsValue({
            vanJaminKshetra: res.data.vanJaminArea?.toString() ?? '',
            gavthanKshetra: res.data.villageSite?.toString() ?? '',
          });
          setIsLoading(false);
        }
      },
      (err) => {
        setIsLoading(false);
      },
    );
  };

  const handleInputChange = (index, field, value) => {
    const newEntries = [...khatedarKshetra.entries];
    newEntries[index][field] = value;
    setKhatedarKshetra({ ...khatedarKshetra, entries: newEntries });
  };

  const getKhatedarCountAndBelowArea = async (cCode) => {
    sendRequest(
      `${URLS.BaseURL}/gramAdarshTakta/getKhatedarCountAndBelowArea?ccode=${cCode}&revenueYear=${revenueYear}`,
      'GET',
      null,
      (res) => {
        if (res.status == 200) {
          setKhatedarKshetra({
            entries: [
              {
                khatedarSankhya: res.data.khataCountBelow2023?.toString() ?? '',
                kshetra: res.data.areaBelow2023?.toString() ?? '',
              },
              {
                khatedarSankhya: res.data.khataCountAbove2023?.toString() ?? '',
                kshetra: res.data.areaAbove2023?.toString() ?? '',
              },
            ],
          });
          setIsLoading(false);
        }
      },
      (err) => {
        setIsLoading(false);
      },
    );
  };

  const getAkrushakAndPothkhrabAreaByccode = async (cCode) => {
    sendRequest(
      `${URLS.BaseURL}/gramAdarshTakta/getAkrushakAndPothkhrabAreaByccode?ccode=${cCode}`,
      'GET',
      null,
      (res) => {
        if (res.status == 200) {
          form15.setFieldsValue({
            akrushakArea: res.data.akrushakArea?.toString() ?? '',
            potKharabKshetra: res.data.potKharabArea?.toString() ?? '',
          });
          setIsLoading(false);
        }
      },
      (err) => {
        setIsLoading(false);
      },
    );
  };

  const getMahsulMafKshetra = (cCode) => {
    sendRequest(
      `${URLS.BaseURL}/gramAdarshTakta/getMahasulMafOrKamakariJaminiData?cCode=${cCode}`,
      'GET',
      null,
      (res) => {
        if (res.status == 200) {
          form15.setFieldsValue({
            mahsulMafKshetra: res.data.kamAkariArea?.toString() ?? '',
          });
        }
      },
      (err) => {
        setIsLoading(false);
      },
    );
  };

  const getJalSInchanWellData = async (cCode) => {
    sendRequest(
      `${URLS.BaseURL}/gramAdarshTakta/getJalsinchanWellCountByccode?cCode=${cCode}`,
      'GET',
      null,
      (res) => {
        if (res.status == 200) {
          setWellsData([
            {
              label: 'जलसिंचन विहीरिंची संख्या',
              inuse: res.data.inUsedWell,
              notInUse: res.data.notInUsedWell,
            },
          ]);
        }
      },
      (err) => {
        setIsLoading(false);
      },
    );
  };

  const getBindumalaAndDumalaAreas = async (cCode) => {
    sendRequest(
      `${URLS.BaseURL}/gramAdarshTakta/getBindumalaAndDumalaAreas?ccode=${cCode}`,
      'GET',
      null,
      (res) => {
        if (res.status == 200) {
          const bindumala = Number(res.data.bindumalaArea) || 0;
          const dumala = Number(res.data.dumalaArea) || 0;

          setKhsetrafalArea({
            bindumalaArea: res.data.bindumalaArea,
            dumalaArea: res.data.dumalaArea,
            totalArea: bindumala + dumala,
          });
        }
      },
      (err) => {
        setIsLoading(false);
      },
    );
  };

  const getKuranandBagayatAreas = async (cCode) => {
    sendRequest(
      `${URLS.BaseURL}/gramAdarshTakta/getKuranAndBagayatAreaByccode?cCode=${cCode}`,
      'GET',
      null,
      (res) => {
        if (res.status == 200) {
          form15.setFieldsValue({
            kuranArea: res.data.kuran?.toString() ?? '',
            bagayatJaminKshetra: res.data.sumOfBgayatArea?.toString() ?? '',
          });
        }
      },
      (err) => {
        setIsLoading(false);
      },
    );
  };

  const nextStep = () => {
    form15
      .validateFields()
      .then(() => {
        setCurrentStep(currentStep + 1);
      })
      .catch((err) => {
        console.log('Validation failed:', err);
      });
  };

  const prevStep = () => {
    setCurrentStep(currentStep - 1);
  };

  const crops = ['भात', 'खरीप ज्वारी', 'रबी ज्वारी', 'गहू', 'भुईमूग', 'ऊस', 'कडधान्य', 'इतर पिके'];

  const initialCropValues = crops.map(() => ({
    jalashay: { hectare: 0 },
    koradahu: { hectare: 0 },
    itar: { hectare: 0 },
    total: { hectare: 0 },
  }));

  const dataSource = crops.map((crop, index) => ({
    key: index,
    crop,
  }));

  const columns = [
    {
      title: 'पिकाचे नाव',
      key: 'crop',
      render: (_, record) => <b>{record.crop}</b>,
    },
    {
      title: 'जलसिंचित क्षेत्र',
      children: [
        {
          title: 'हेक्टर.आर',
          render: (_, record) => (
            <InputNumber
              min={0}
              value={cropData[record.key]?.jalashay?.hectare ?? 0}
              style={{ width: '100%' }}
              onChange={(value) => updateCropArea(record.key, 'jalashay', value)}
            />
          ),
        },
      ],
    },
    {
      title: 'कोरडवाहू क्षेत्र',
      children: [
        {
          title: 'हेक्टर.आर',
          render: (_, record) => (
            <InputNumber
              min={0}
              value={cropData[record.key]?.koradahu?.hectare ?? 0}
              style={{ width: '100%' }}
              onChange={(value) => updateCropArea(record.key, 'koradahu', value)}
            />
          ),
        },
      ],
    },
    {
      title: 'इतर क्षेत्र',
      children: [
        {
          title: 'हेक्टर.आर',
          render: (_, record) => (
            <InputNumber
              min={0}
              value={cropData[record.key]?.itar?.hectare ?? 0}
              style={{ width: '100%' }}
              onChange={(value) => updateCropArea(record.key, 'itar', value)}
            />
          ),
        },
      ],
    },
    {
      title: 'एकूण',
      children: [
        {
          title: 'हेक्टर.आर',
          render: (_, record) => (
            <InputNumber
              min={0}
              value={cropData[record.key]?.total?.hectare ?? 0}
              style={{ width: '100%' }}
              readOnly
              className="total-field"
            />
          ),
        },
      ],
    },
  ];

  useEffect(() => {
    if (!existingData) {
      setCropData(initialCropValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateCropArea = (key, field, value) => {
    setCropData((previous) => {
      const current = previous[key] || initialCropValues[key];
      const updatedCrop = {
        ...current,
        [field]: { hectare: value ?? 0 },
      };
      updatedCrop.total = {
        hectare:
          Number(updatedCrop.jalashay.hectare || 0) +
          Number(updatedCrop.koradahu.hectare || 0) +
          Number(updatedCrop.itar.hectare || 0),
      };
      const next = [...previous];
      next[key] = updatedCrop;
      return next;
    });
  };

  const handleInputforAkrushakChange = (index, field, value) => {
    const newData = [...akrushakData];
    newData[index] = {
      ...newData[index],
      [field]: value,
    };
    setAkrushakData(newData);
  };

  const akrushakcolumns = [
    {
      title: 'अकृषिक आकारणीची एकूण मागणी',
      dataIndex: 'label',
      key: 'label',
    },
    {
      title: 'चालू वर्ष',
      dataIndex: 'chaluVarsh',
      key: 'chaluVarsh',
      render: (_, record, index) => (
        <Input
          placeholder="चालू वर्ष"
          value={akrushakData[index]?.chaluVarsh}
          onChange={(e) => handleInputforAkrushakChange(index, 'chaluVarsh', e.target.value)}
        />
      ),
    },
    {
      title: 'मागील वर्ष',
      dataIndex: 'maghilVarsh',
      key: 'maghilVarsh',
      render: (_, record, index) => (
        <Input
          placeholder="मागील वर्ष"
          value={akrushakData[index]?.maghilVarsh}
          onChange={(e) => handleInputforAkrushakChange(index, 'maghilVarsh', e.target.value)}
        />
      ),
    },
  ];

  const kshetrafalcolumns = [
    {
      title: 'एकूण क्षेत्रफळ',
      dataIndex: 'label',
      key: 'label',
    },
    {
      title: 'बिन-दुमाला क्षेत्रफळ',
      dataIndex: 'bindumalaKshetr',
      key: 'bindumalaKshetr',
      render: () => (
        <Input
          value={khsetrafalArea.bindumalaArea}
          onChange={(e) => handlekshetrafalInputChange('bindumalaArea', e.target.value)}
        />
      ),
    },
    {
      title: 'दुमाला क्षेत्रफळ',
      dataIndex: 'dumalaKshetr',
      key: 'dumalaKshetr',
      render: () => (
        <Input
          value={khsetrafalArea.dumalaArea}
          onChange={(e) => handlekshetrafalInputChange('dumalaArea', e.target.value)}
        />
      ),
    },
    {
      title: 'संपूर्ण क्षेत्रफळ',
      dataIndex: 'totalKshetr',
      key: 'totalKshetr',
      render: () => (
        <Input
          value={khsetrafalArea.totalArea}
          readOnly
          style={{ background: '#f5f5f5' }}
        />
      ),
    },
  ];

  const handlekshetrafalInputChange = (fieldName, value) => {
    setKhsetrafalArea((prev) => {
      const updatedData = {
        ...prev,
        [fieldName]: value,
      };

      const bindumala = Number(updatedData.bindumalaArea) || 0;
      const dumala = Number(updatedData.dumalaArea) || 0;

      updatedData.totalArea = bindumala + dumala;

      return updatedData;
    });
  };

  const akrushakdataSource = [
    {
      key: '1',
      label: '',
    },
  ];

  const data = [
    { key: '1', name: '१. कालवे' },
    { key: '2', name: '२. बांध' },
    { key: '3', name: '३. विहिरी ' },
    { key: '3a', name: 'अ. मोटा' },
    { key: '3b', name: 'ब. तेल इंजिन' },
    { key: '3c', name: 'क. विजेवर मोटारी' },
    { key: '3d', name: 'ड. उघरण जलसिंचन' },
    { key: '3e', name: 'ई. पंप संच' },
    { key: '4', name: '४. बुडकी' },
    { key: '5', name: '५. इतर' },
  ];

  const waterResoursescolumns = [
    {
      title: 'साधनाचे नाव',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <span>{text}</span>,
    },
    {
      title: 'संख्या',
      dataIndex: 'number',
      key: 'number',
      render: (_, record) => (
        <Form.Item name={[record.key, 'number']} style={{ margin: 0 }}>
          <InputNumber min={0} size="small" style={{ width: '120px' }} />
        </Form.Item>
      ),
    },
    {
      title: 'क्षेत्रफळ (हेक्टर.आर) ',
      dataIndex: 'hectare',
      key: 'hectare',
      render: (_, record) => (
        <Form.Item name={[record.key, 'hectare']} style={{ margin: 0 }}>
          <InputNumber min={0} size="small" style={{ width: '120px' }} />
        </Form.Item>
      ),
    },
  ];

  useEffect(() => {
    const initialValues = {};
    initialValues.animalWithHorn = 0;
    initialValues.animalWithoutHorn = 0;
    const setDefaults = (items) => {
      items.forEach((item) => {
        initialValues[item.key] = { number: 0, hectare: 0, are: 0 };
        if (item.children) setDefaults(item.children);
      });
    };
    setDefaults(data);
    if (!existingData) {
      jalsinchanForm.setFieldsValue(initialValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jalsinchanForm, existingData]);

  const Yeardata = [
    { key: 'current', year: 'चालू वर्ष' },
    { key: 'previous', year: 'मागील वर्ष' },
  ];

  const maganiYearcolumns = [
    {
      title: 'वर्ष',
      dataIndex: 'year',
      key: 'year',
    },
    {
      title: 'नियत',
      dataIndex: 'niyat',
      key: 'niyat',
      render: (_, record) => (
        <InputNumber
          min={0}
          value={mahsulMagniAll[record.key]?.niyat}
          onChange={(value) => handleMahsulMaganiValueChange(record.key, 'niyat', value)}
          size="small"
          style={{ width: '200px' }}
        />
      ),
    },
    {
      title: 'संकीर्ण',
      dataIndex: 'sankirn',
      key: 'sankirn',
      render: (_, record) => (
        <InputNumber
          min={0}
          value={mahsulMagniAll[record.key]?.sankirn}
          onChange={(value) => handleMahsulMaganiValueChange(record.key, 'sankirn', value)}
          size="small"
          style={{ width: '200px' }}
        />
      ),
    },
    {
      title: 'एकूण',
      dataIndex: 'total',
      key: 'total',
      render: (_, record) => <span>{mahsulMagniAll[record.key]?.total}</span>,
    },
  ];

  const handleMahsulMaganiValueChange = (yearKey, field, value) => {
    setMahsulMagniAll((prev) => ({
      ...prev,
      [yearKey]: {
        ...prev[yearKey],
        [field]: value || 0,
        total:
          field === 'niyat'
            ? (value || 0) + prev[yearKey].sankirn
            : prev[yearKey].niyat + (value || 0),
      },
    }));
  };

  const handleItaritarmaganiValueChange = (yearKey, field, value) => {
    setItaritarmaganiData((prev) => ({
      ...prev,
      [yearKey]: {
        ...prev[yearKey],
        [field]: value || 0,
      },
    }));
  };

  const itaritarmaganiYearcolumns = [
    {
      title: 'वर्ष',
      dataIndex: 'year',
      key: 'year',
    },
    {
      title: 'शिक्षण कर',
      dataIndex: 'shikshanupkar',
      key: 'shikshanupkar',
      render: (_, record) => (
        <InputNumber
          min={0}
          value={itaritarmaganiData[record.key]?.shikshanupkar}
          onChange={(value) => handleItaritarmaganiValueChange(record.key, 'shikshanupkar', value)}
          size="small"
          style={{ width: '200px' }}
        />
      ),
    },
    {
      title: 'रोजगार हमी कर',
      dataIndex: 'rojgarhami',
      key: 'rojgarhami',
      render: (_, record) => (
        <InputNumber
          min={0}
          value={itaritarmaganiData[record.key]?.rojgarhami}
          onChange={(value) => handleItaritarmaganiValueChange(record.key, 'rojgarhami', value)}
          size="small"
          style={{ width: '200px' }}
        />
      ),
    },
  ];

  const waterSypplytype = [
    { key: '1', supply: 'पिण्यासाठी' },
    { key: '2', supply: 'शेतीसाठी' },
  ];

  // State-driven Water Supply Resources columns
  const waterSupplyresourses = [
    {
      title: 'पुरवठा प्रकार',
      dataIndex: 'supply',
      key: 'supply',
    },
    {
      title: 'विहीर संख्या',
      dataIndex: 'wellsNo',
      key: 'wellsNo',
      render: (_, record) => (
        <InputNumber
          min={0}
          value={waterSupplyData[record.key]?.wellsNo ?? 0}
          onChange={(value) => handleWaterSupplyChange(record.key, 'wellsNo', value)}
          size="small"
          style={{ width: '200px' }}
        />
      ),
    },
    {
      title: 'नदी संख्या',
      dataIndex: 'riverNo',
      key: 'riverNo',
      render: (_, record) => (
        <InputNumber
          min={0}
          value={waterSupplyData[record.key]?.riverNo ?? 0}
          onChange={(value) => handleWaterSupplyChange(record.key, 'riverNo', value)}
          size="small"
          style={{ width: '200px' }}
        />
      ),
    },
    {
      title: 'विंधणविहीर संख्या',
      dataIndex: 'tubewellsNo',
      key: 'tubewellsNo',
      render: (_, record) => (
        <InputNumber
          min={0}
          value={waterSupplyData[record.key]?.tubewellsNo ?? 0}
          onChange={(value) => handleWaterSupplyChange(record.key, 'tubewellsNo', value)}
          size="small"
          style={{ width: '200px' }}
        />
      ),
    },
    {
      title: 'कालवा संख्या ',
      dataIndex: 'kalvaNo',
      key: 'kalvaNo',
      render: (_, record) => (
        <InputNumber
          min={0}
          value={waterSupplyData[record.key]?.kalvaNo ?? 0}
          onChange={(value) => handleWaterSupplyChange(record.key, 'kalvaNo', value)}
          size="small"
          style={{ width: '200px' }}
        />
      ),
    },
    {
      title: 'तलाव संख्या ',
      dataIndex: 'talaavNo',
      key: 'talaavNo',
      render: (_, record) => (
        <InputNumber
          min={0}
          value={waterSupplyData[record.key]?.talaavNo ?? 0}
          onChange={(value) => handleWaterSupplyChange(record.key, 'talaavNo', value)}
          size="small"
          style={{ width: '200px' }}
        />
      ),
    },
  ];

  useEffect(() => {
    const initialValues = {};
    Yeardata.forEach((item) => {
      initialValues[item.key] = { niyat: 0, sankirn: 0 };
    });
    if (!existingData) {
      form.setFieldsValue(initialValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, existingData]);

  const animalColumns = [
    {
      title: 'गुरांची आणि पशू संख्या',
      dataIndex: 'label',
      key: 'label',
    },
    {
      title: 'शिंग असलेली',
      key: 'animalWithHorn',
      render: () => (
        <Form.Item
          name={`animalWithHorn`}
          rules={[{ required: true, message: 'शिंग असलेली संख्या द्या' }]}
          noStyle
        >
          <InputNumber placeholder="संख्या" style={{ width: '100%' }} />
        </Form.Item>
      ),
    },
    {
      title: 'शिंग नसलेली',
      key: 'animalWithoutHorn',
      render: () => (
        <Form.Item
          name={`animalWithoutHorn`}
          rules={[{ required: true, message: 'शिंग नसलेली संख्या द्या' }]}
          noStyle
        >
          <InputNumber placeholder="संख्या" style={{ width: '100%' }} />
        </Form.Item>
      ),
    },
  ];

  const animaldataSource = [
    {
      key: '1',
      label: 'एकूण प्राणी',
    },
  ];

  const irrigatedwellsSource = [
    {
      key: '1',
      label: '',
    },
  ];

  const handleInputWellDataChange = (index, field, value) => {
    const newData = [...wellsData];
    newData[index] = {
      ...newData[index],
      [field]: value,
    };
    setWellsData(newData);
  };

  const irrigatedwellsColumns = [
    {
      title: 'जलसिंचन विहीरिंची संख्या',
      dataIndex: 'label',
      key: 'label',
    },
    {
      title: 'वापरात असलेल्या विहीरिंची संख्या',
      dataIndex: 'inuse',
      key: 'inuse',
      render: (_, record, index) => (
        <Input
          placeholder="वापरात असलेल्या विहीरिंची संख्या"
          value={wellsData[index]?.inuse}
          onChange={(e) => handleInputWellDataChange(index, 'inuse', e.target.value)}
        />
      ),
    },
    {
      title: 'वापरात नसलेल्या विहीरिंची संख्या',
      dataIndex: 'notInUse',
      key: 'notInUse',
      render: (_, record, index) => (
        <Input
          placeholder="वापरात नसलेल्या विहीरिंची संख्या"
          value={wellsData[index]?.notInUse}
          onChange={(e) => handleInputWellDataChange(index, 'notInUse', e.target.value)}
        />
      ),
    },
  ];

  const handleSubmit = async () => {
    setIsLoading(true);

    try {
      await form15.validateFields();
      await form.validateFields();
      await formAnimal.validateFields();

      const formValues = form15.getFieldsValue(true);
      const Values = form.getFieldsValue(true);
      const animalValues = formAnimal.getFieldsValue(true);
      const jalsinchantypesValues = jalsinchanForm.getFieldsValue(true);

      const rawVadyanchiList = Values.vadyanchiList || [];

      const wadaInformationList = rawVadyanchiList
        .filter((item) => item && item.nave && item.loksankhya)
        .map((item) => ({
          wadaName: item.nave,
          wadaPopulation: parseInt(item.loksankhya, 10) || 0,
        }));

      const dynamicLandPayload = {};
      landTypes.forEach((item) => {
        dynamicLandPayload[item.payloadKey] = parseFloat(Values[`land_${item.key}`]) || 0;
      });

      const cropValues = cropData;

      const cropAreas = crops.map((crop, index) => {
        const cropItem = cropValues[index] || {};
        return {
          cropName: crop,
          irrigationArea: Number(cropItem?.jalashay?.hectare) || 0,
          koradwahuArea: Number(cropItem?.koradahu?.hectare) || 0,
          otherArea: Number(cropItem?.itar?.hectare) || 0,
          totalCropArea: Number(cropItem?.total?.hectare) || 0,
        };
      });

      const villageDataCode = JSON.parse(localStorage.getItem('villageData1'));
      const vilCode = villageDataCode[0]?.cCode;

      const malePop = parseInt(formValues.malePopulation) || 0;
      const femalePop = parseInt(formValues.femalePopulation) || 0;

      const drinkingRes = waterSupplyData['1'] || {};
      const agriRes = waterSupplyData['2'] || {};

      const payload = {
        ...(editId ? { id: editId } : {}),
        ...dynamicLandPayload,
        districtCode: parseInt(districtCode),
        talukaCode: parseInt(talukaCode),
        ccode: vilCode,
        revenueYear: revenueYear,
        villageTotalArea: parseFloat(formValues.area) || 0,
        villagePopulation: malePop + femalePop,
        malePopulation: malePop,
        femalePopulation: femalePop,
        otherPopulation: 0,
        khatedarBhogwataCountGrater: parseInt(khatedarKshetra.entries[1]?.khatedarSankhya) || 0,
        khatedarBhogwataCountless: parseInt(khatedarKshetra.entries[0]?.khatedarSankhya) || 0,
        khatedarBhogwataAreaGrater: parseFloat(khatedarKshetra.entries[1].kshetra) || 0,
        khatedarBhogwataAreaLess: parseFloat(khatedarKshetra.entries[0].kshetra) || 0,
        landlessFarmLaborers: parseInt(formValues.landlessworkers) || 0,
        numberOfArtisans: parseInt(formValues.craftsmenno) || 0,
        bindumalaArea: parseFloat(khsetrafalArea.bindumalaArea) || 0,
        dumalaArea: parseFloat(khsetrafalArea.dumalaArea) || 0,
        bindumalaDumalaTotalArea: parseFloat(khsetrafalArea.totalArea) || 0,
        akrushik: parseFloat(formValues.akrushakArea) || 0,
        govPadikLandArea: parseFloat(formValues.sarkariPaditKshetra) || 0,
        padikLandArea: parseFloat(formValues.padikKshetra) || 0,
        potkharabaArea: parseFloat(formValues.potKharabKshetra) || 0,
        gavthanArea: parseFloat(formValues.gavthanKshetra) || 0,
        forestLandArea: parseFloat(formValues.vanJaminKshetra) || 0,
        kuranArea: parseFloat(formValues.kuranArea) || 0,
        plargroundArea: parseFloat(formValues.playgroundArea) || 0,
        mahsulmafOrKamakariLandArea: parseFloat(formValues.mahsulMafKshetra) || 0,
        areaUnderEncroachment: parseFloat(formValues.encroachmentArea) || 0,
        bagayatArea: parseFloat(formValues.bagayatJaminKshetra) || 0,

        agriTotalDemand: mahsulMagniAll.current.total || 0,
        agriTotalNiyatDemand: mahsulMagniAll.current.niyat || 0,
        agriTotalSankirnDemand: mahsulMagniAll.current.sankirn || 0,
        agriTotalDemandPrevious: mahsulMagniAll.previous.total || 0,
        agriTotalNiyatDemandPrevious: mahsulMagniAll.previous.niyat || 0,
        agriTotalSankirnDemandPrevious: mahsulMagniAll.previous.sankirn || 0,
        akrushakTotalDemand: parseInt(akrushakData[0]?.chaluVarsh) || 0,
        akrushakTotalDemandPrevious: parseInt(akrushakData[0]?.maghilVarsh) || 0,
        educationalCessCurrent: itaritarmaganiData.current.shikshanupkar || 0,
        educationalCessPrevious: itaritarmaganiData.previous.shikshanupkar || 0,
        employeeGuaranteeSchemeCurrent: itaritarmaganiData.current.rojgarhami || 0,
        employeeGuaranteeSchemePrevious: itaritarmaganiData.previous.rojgarhami || 0,
        sankirnCurrent: mahsulMagniAll.current.sankirn || 0,
        sankirnPrevious: mahsulMagniAll.previous.sankirn || 0,
        averageRainfall: parseFloat(formValues.rainfall) || 0,
        drinkingWaterResourceCount: parseInt(formValues.waterResoursesnos) || 0,
        irrWellsUsed: parseInt(wellsData[0]?.inuse) || 0,
        irrWellsUnused: parseInt(wellsData[0]?.notInUse) || 0,
        irrKalwaArea: jalsinchantypesValues['1']?.hectare || jalsinchantypesValues[1]?.hectare || 0,
        irrBandhArea: parseInt(jalsinchantypesValues['2']?.hectare || jalsinchantypesValues[2]?.hectare) || 0,
        irrWellMotaArea: parseInt(jalsinchantypesValues['3a']?.hectare) || 0,
        irrWellOilEnginArea: parseInt(jalsinchantypesValues['3b']?.hectare) || 0,
        irrWellElectricMotarArea: parseInt(jalsinchantypesValues['3c']?.hectare) || 0,
        irrUgharanArea: parseInt(jalsinchantypesValues['3d']?.hectare) || 0,
        irrWellPumpSanchArea: parseInt(jalsinchantypesValues['3e']?.hectare) || 0,
        irrWellArea: parseInt(jalsinchantypesValues['3']?.hectare || jalsinchantypesValues[3]?.hectare) || 0,
        irrBudkiArea: parseInt(jalsinchantypesValues['4']?.hectare || jalsinchantypesValues[4]?.hectare) || 0,
        otherIrrigation: parseInt(jalsinchantypesValues['5']?.hectare || jalsinchantypesValues[5]?.hectare) || 0,
        irrKalwaCount: jalsinchantypesValues['1']?.number || jalsinchantypesValues[1]?.number || 0,
        irrBandhCount: parseInt(jalsinchantypesValues['2']?.number || jalsinchantypesValues[2]?.number) || 0,
        irrWellMotaCount: parseInt(jalsinchantypesValues['3a']?.number) || 0,
        irrWellOilEnginCount: parseInt(jalsinchantypesValues['3b']?.number) || 0,
        irrWellElectricMotarCount: parseInt(jalsinchantypesValues['3c']?.number) || 0,
        irrUgharanCount: parseInt(jalsinchantypesValues['3d']?.number) || 0,
        irrWellPumpSanchCount: parseInt(jalsinchantypesValues['3e']?.number) || 0,
        irrWellCount: parseInt(jalsinchantypesValues['3']?.number || jalsinchantypesValues[3]?.number) || 0,
        irrBudkiCount: parseInt(jalsinchantypesValues['4']?.number || jalsinchantypesValues[4]?.number) || 0,
        other_irrigation_count: parseInt(jalsinchantypesValues['5']?.number || jalsinchantypesValues[5]?.number) || 0,
        animalWithHorn: animalValues.animalWithHorn || 0,
        animalWithoutHorn: animalValues.animalWithoutHorn || 0,
        gramPanchayatOrGroupGramPanchayat: parseInt(formValues.grampanchayat) || 0,
        judiciary: parseInt(formValues.nyaypanchyayct) || 0,
        panchayatCommittee: parseInt(formValues.panchayatSamiti) || 0,
        nearestPoliceStation: parseInt(formValues.policeStation) || 0,
        postalOffice: parseInt(formValues.postOffice) || 0,
        primarySchool: parseInt(formValues.primarySchool) || 0,
        secondarySchool: parseInt(formValues.secondarySchool) || 0,
        college: parseInt(formValues.colleges) || 0,
        publicHospital: parseInt(formValues.hospitals) || 0,
        transport: formValues.transportations,
        coOrganization: parseInt(formValues.GovOrg) || 0,
        coOperativeFactories: parseInt(formValues.CooperativeFactories) || 0,
        library: 0,
        nearestRailwayStation: 0,
        railwayStationDistanceFromVillage: formValues.NearestRailwayStationandDistance,
        chawadi: 0,
        rashanShopCount: parseInt(formValues.rashanshop) || 0,
        sarpanchName: formValues.sarpanch || '',
        policePatilName: formValues.PolicePatil || '',
        kotwalCount: parseInt(formValues.kotvalCount) || 0,
        kotwalName: formValues.kotval || '',
        cropAreas: cropAreas,
        total_eseva_kendra: parseInt(formValues.eSevakendraNos) || 0,
        panipuravathaDrinkingWellCount: Number(drinkingRes?.wellsNo) || 0,
        panipuravathaDrinkingRiverCount: Number(drinkingRes?.riverNo) || 0,
        panipuravathaDrinkingVindhanVihirCount: Number(drinkingRes?.tubewellsNo) || 0,
        panipuravathaDrinkingKalwaCount: Number(drinkingRes?.kalvaNo) || 0,
        panipuravathaDrinkingTalawCount: Number(drinkingRes?.talaavNo) || 0,
        panipuravathaAgriWellCount: Number(agriRes?.wellsNo) || 0,
        panipuravathaAgriRiverCount: Number(agriRes?.riverNo) || 0,
        panipuravathaAgriVindhanVihirCount: Number(agriRes?.tubewellsNo) || 0,
        panipuravathaAgriKalwaCount: Number(agriRes?.kalvaNo) || 0,
        panipuravathaAgriTalawCount: Number(agriRes?.talaavNo) || 0,
        wadaInformationList: wadaInformationList,
      };

      const endpoint = editId
        ? `${URLS.BaseURL}/gramAdarshTakta/updateGramAdarshTaktaData/${editId}`
        : `${URLS.BaseURL}/gramAdarshTakta/saveGramAdarshTaktaData`;

      await sendRequest(
        endpoint,
        editId ? 'PUT' : 'POST',
        payload,
        (res) => {
          message.success(editId ? 'Record updated successfully!' : 'Form submitted successfully!');
          setIsLoading(false);
          form15.resetFields();
          jalsinchanForm.resetFields();
          form.resetFields();
          formAnimal.resetFields();
          history.push({
            pathname: `/reports/Gram-Adarsh-Chart`,
          });
        },
        (err) => {
          message.error('Error submitting form');
          setIsLoading(false);
        },
      );
    } catch (error) {
      console.error('Validation or submission error:', error);
      setIsLoading(false);

      if (error.errorFields) {
        message.error('कृपया सर्व फील्ड्स भरा.');
      } else {
        message.error('Error submitting form');
      }
    }
  };

  const steps = [
    {
      title: '',
      content: (
        <>
          <Row>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'Area is Required' },
                  { type: 'string', max: 12, message: 'Area should be upto 12 Characters' },
                ]}
                name={'area'}
                label={<FormattedMessage id="gramAdarshTakta.area" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>

            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                name={'playgroundArea'}
                label={<FormattedMessage id="gramAdarshTakta.playground" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                name={'encroachmentArea'}
                label={<FormattedMessage id="gramAdarshTakta.encroachment" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>

            <Col xl={6} lg={6} md={6} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'Revenue-exempt Area is Required' },
                  { type: 'string', max: 12, message: 'Revenue-exempt Area should be upto 12 Characters' },
                ]}
                name={'mahsulMafKshetra'}
                label={<FormattedMessage id="gramAdarshTakta.mahsulMafJaminKshetra" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
          </Row>

          <Row>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'Pasture Area is Required' },
                  { type: 'string', max: 12, message: 'Pasture Area should be upto 12 Characters' },
                ]}
                name={'kuranArea'}
                label={<FormattedMessage id="gramAdarshTakta.pastureArea" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'Area of ​​land under non-agricultural use is Required' },
                  { type: 'string', max: 12, message: 'Area of ​​land under non-agricultural use should be upto 12 Characters' },
                ]}
                name={'akrushakArea'}
                label={<FormattedMessage id="gramAdarshTakta.AkrushikJaminKshetra" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'Government wasteland area is Required' },
                  { type: 'string', max: 12, message: 'Government wasteland area should be upto 12 Characters' },
                ]}
                name={'sarkariPaditKshetra'}
                label={<FormattedMessage id="gramAdarshTakta.sarkariPaditKshetra" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'Wasteland area is Required' },
                  { type: 'string', max: 12, message: 'Wasteland area should be upto 12 Characters' },
                ]}
                name={'padikKshetra'}
                label={<FormattedMessage id="gramAdarshTakta.padikKshetra" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
          </Row>
          <Row>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                label={<FormattedMessage id="gramAdarshTakta.potKharabKshetra" />}
                name={'potKharabKshetra'}
                rules={[
                  { required: true, message: 'Government wasteland area is Required' },
                  { type: 'string', max: 12, message: 'Government wasteland area should be up to 12 characters' },
                ]}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>

            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'Gaothan area is Required' },
                  { type: 'string', max: 12, message: 'Gaothan area should be up to 12 characters' },
                ]}
                name={'gavthanKshetra'}
                label={<FormattedMessage id="gramAdarshTakta.gavthanKshetra" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'Government wasteland area is Required' },
                  { type: 'string', max: 12, message: 'Government wasteland area should be upto 12 Characters' },
                ]}
                name={'vanJaminKshetra'}
                label={<FormattedMessage id="gramAdarshTakta.vanJaminKshetra" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>

            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'Area of ​​irrigated land is Required' },
                  { type: 'string', max: 12, message: 'Area of ​​irrigated land should be upto 12 Characters' },
                ]}
                name={'bagayatJaminKshetra'}
                label={<FormattedMessage id="gramAdarshTakta.bagayatJaminKshetra" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
          </Row>
          <Form
            form={form}
            component={false}
            name="akrushak_jamin_mahsul"
            autoComplete="off"
            style={{ marginBottom: 20 }}
          >
            <Table
              columns={kshetrafalcolumns}
              dataSource={akrushakdataSource}
              pagination={false}
              bordered
              size="middle"
            />
          </Form>

          {/* ===== FIXED KHATEDAR SECTION ALIGNMENT ===== */}
          <Row>
            <Form component={false} style={{ width: '100%' }}>
              <Row>
                <h3 style={{ textAlign: 'center', fontWeight: 'bold', marginBottom: 16, width: '100%' }}>
                  <FormattedMessage
                    style={{ textAlign: 'center' }}
                    id="gramAdarshTakta.KhatedarSankhyaAndKshetra"
                  />
                </h3>
              </Row>

              <Row gutter={16} style={{ marginBottom: 8 }}>
                <Col span={10}>
                  <strong>खातेदारांची संख्या व त्यांच्या भोगवट्याखालील जमिनीचे क्षेत्रक्र.</strong>
                </Col>
                <Col span={6}>
                  <strong>खतेदारांची संख्या</strong>
                </Col>
                <Col span={6}>
                  <strong>क्षेत्र</strong>
                </Col>
                <Col span={2} />
              </Row>

              {Khatedarlabels.map((label, index) => (
                <Row
                  key={index}
                  gutter={16}
                  align="middle"
                  style={{ marginBottom: 12 }}
                >
                  <Col span={10}>{label}</Col>
                  <Col span={6}>
                    <Form.Item
                      style={{ marginBottom: 0 }}
                      rules={[
                        { required: true, message: 'Khatedar Sankhya is required' },
                        { type: 'string', max: 12, message: 'Max 12 characters' },
                      ]}
                    >
                      <Input
                        value={khatedarKshetra.entries[index].khatedarSankhya}
                        onChange={(e) =>
                          handleInputChange(index, 'khatedarSankhya', e.target.value)
                        }
                        maxLength={12}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={6}>
                    <Form.Item
                      style={{ marginBottom: 0 }}
                      rules={[{ required: true, message: 'Kshetra is required' }]}
                    >
                      <Input
                        value={khatedarKshetra.entries[index].kshetra}
                        onChange={(e) => handleInputChange(index, 'kshetra', e.target.value)}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={2} />
                </Row>
              ))}
            </Form>
          </Row>
          {/* ===== END KHATEDAR SECTION ===== */}

          <Form
            form={form}
            component={false}
            name="land_form_table"
            autoComplete="off"
            onValuesChange={(changedValues, allValues) => {
              if (changedValues.land_kharip !== undefined || changedValues.land_rabbi !== undefined) {
                const kharip = Number(allValues.land_kharip) || 0;
                const rabbi = Number(allValues.land_rabbi) || 0;
                form.setFieldsValue({ land_total: kharip + rabbi });
              }
            }}
          >
            <h3 style={{ textAlign: 'center', fontWeight: 'bold' }}>लागवडयोग्य जमिनीचे क्षेत्र </h3>

            <Row gutter={16} style={{ fontWeight: 'bold', marginBottom: 2 }}>
              <Col span={8}>जमीन प्रकार</Col>
              <Col span={8}>क्षेत्र (हेक्टर.आर)</Col>
            </Row>

            {landTypes.map((item) => (
              <Row gutter={16} key={item.key} style={{ marginBottom: 8 }}>
                <Col span={8}>
                  <Typography.Text strong>{item.label}</Typography.Text>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name={`land_${item.key}`}
                    rules={
                      item.key !== 'total'
                        ? [{ required: true, message: `${item.label} क्षेत्र आवश्यक आहे` }]
                        : []
                    }
                  >
                    <InputNumber
                      min={0}
                      style={{ width: '100%' }}
                      placeholder="हेक्टर"
                      readOnly={item.key === 'total'}
                      className={item.key === 'total' ? 'ant-input-number-disabled' : ''}
                    />
                  </Form.Item>
                </Col>
              </Row>
            ))}
          </Form>
          <h3 style={{ textAlign: 'center', fontWeight: 'bold', marginBottom: 8 }}>
            जलसिंचनाची साधने व क्षेत्रफळ (Water Irrigation Resources and Area)
          </h3>
          <Form form={jalsinchanForm} component={false} name="water_resources_table" autoComplete="off">
            <Table
              columns={waterResoursescolumns}
              dataSource={data}
              pagination={false}
              bordered
              size="small"
            />
          </Form>
        </>
      ),
    },
    {
      title: '',
      content: (
        <>
          <h3 style={{ textAlign: 'center', fontWeight: 'bold', marginBottom: 8 }}>
            एकूण जमीन महसूल मागणी (EKUN JAMIN MAHSUL MAGANI)
          </h3>

          <Form form={form} component={false} name="ekun_jamin_mahsul" autoComplete="off" style={{ marginBottom: 20 }}>
            <Table
              columns={maganiYearcolumns}
              dataSource={Yeardata}
              pagination={false}
              bordered
              size="small"
            />
          </Form>
          <h3 style={{ textAlign: 'center', fontWeight: 'bold', marginBottom: 8 }}>
            इतर महसुली मागण्या (Other Revenue Demands)
          </h3>

          <Form form={form} component={false} name="itar_jamin_mahsul" autoComplete="off" style={{ marginBottom: 20 }}>
            <Table
              columns={itaritarmaganiYearcolumns}
              dataSource={Yeardata}
              pagination={false}
              bordered
              size="medium"
            />
          </Form>
          <h3 style={{ textAlign: 'center', fontWeight: 'bold', marginBottom: 8 }}>
            अकृषिक आकारणीची एकूण मागणी (Total Demand for Non-Agricultural Land)
          </h3>
          <Form
            form={form}
            component={false}
            name="akrushak_jamin_mahsul"
            autoComplete="off"
            style={{ marginBottom: 20 }}
          >
            <Table
              columns={akrushakcolumns}
              dataSource={akrushakdataSource}
              pagination={false}
              bordered
              size="middle"
            />
          </Form>

          <Row xl={1} lg={1} md={1} sm={1} xs={1}></Row>
        </>
      ),
    },
    {
      title: '',
      content: (
        <>
          <Row gutter={[16, 16]}>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                name="malePopulation"
                label="पुरुषांची लोकसंख्या"
                rules={[
                  { required: true, message: 'पुरुषांची लोकसंख्या आवश्यक आहे' },
                  { type: 'string', max: 12, message: 'कमाल १२ अंक' },
                ]}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>

            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                name="femalePopulation"
                label="स्त्रियांची लोकसंख्या"
                rules={[
                  { required: true, message: 'स्त्रियांची लोकसंख्या आवश्यक आहे' },
                  { type: 'string', max: 12, message: 'कमाल १२ अंक' },
                ]}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>

            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item name="totalPopulation" label="एकूण लोकसंख्या">
                <Input maxLength={12} readOnly style={{ background: '#f5f5f5' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No. Of Landless workers is Required' },
                  { type: 'string', max: 12, message: 'No. Of Landless workers should be upto 12 Characters' },
                ]}
                name={'landlessworkers'}
                label={<FormattedMessage id="gramAdarshTakta.landless" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No. Of Craftsmen is Required' },
                  { type: 'string', max: 12, message: 'No. Of Craftsmen should be upto 12 Characters' },
                ]}
                name={'craftsmenno'}
                label={<FormattedMessage id="gramAdarshTakta.craftsmen" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
          </Row>

          <Form form={formAnimal} component={false} name="animal_count_form" autoComplete="off">
            <Table
              columns={animalColumns}
              dataSource={animaldataSource}
              pagination={false}
              bordered
              size="small"
            />
          </Form>

          <Form form={form} component={false} name="well_count_form" autoComplete="off" style={{ marginTop: 20 }}>
            <Table
              columns={irrigatedwellsColumns}
              dataSource={irrigatedwellsSource}
              pagination={false}
              bordered
              size="small"
            />
          </Form>

          <Form
            form={form}
            component={false}
            name="dynamic_vasti_form"
            initialValues={{ vadyanchiList: [{}] }}
            autoComplete="off"
          >
            <h3 style={{ textAlign: 'center', fontWeight: 'bold', marginBottom: 16 }}>
              गावातील वाड्यांची नावे व त्यांची लोकसंख्या
            </h3>

            <Form.List name="vadyanchiList">
              {(fields, { add, remove }) => (
                <>
                  {fields.map(({ key, name, ...restField }) => (
                    <Row gutter={16} key={key} style={{ marginBottom: 8, alignItems: 'center' }}>
                      <Col span={10}>
                        <Form.Item
                          {...restField}
                          name={[name, 'nave']}
                          rules={[{ required: true, message: 'वाड्याचे नाव आवश्यक आहे' }]}
                        >
                          <Input placeholder="वाड्याचे नाव" />
                        </Form.Item>
                      </Col>
                      <Col span={10}>
                        <Form.Item
                          {...restField}
                          name={[name, 'loksankhya']}
                          rules={[{ required: true, message: 'लोकसंख्या आवश्यक आहे' }]}
                        >
                          <Input
                            placeholder="लोकसंख्या"
                            onKeyPress={KeyPressEvents.isInputNumber}
                          />
                        </Form.Item>
                      </Col>
                      <Col span={4}>
                        {fields.length > 1 && (
                          <MinusCircleOutlined
                            onClick={() => remove(name)}
                            style={{ fontSize: 20, color: 'red', cursor: 'pointer' }}
                          />
                        )}
                      </Col>
                    </Row>
                  ))}

                  <Form.Item>
                    <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                      नवा वाडा जोडा
                    </Button>
                  </Form.Item>
                </>
              )}
            </Form.List>
          </Form>
        </>
      ),
    },

    {
      title: '',
      content: (
        <>
          <Row>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No. Of Water Resources is Required' },
                  { type: 'string', max: 12, message: 'No. Of Water Resources should be upto 12 Characters' },
                ]}
                name={'waterResoursesnos'}
                label={<FormattedMessage id="gramAdarshTakta.waterResourses" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'rainfall value is Required' },
                  { type: 'string', max: 12, message: 'rainfall value should be upto 12 Characters' },
                ]}
                name={'rainfall'}
                label={<FormattedMessage id="gramAdarshTakta.rainfall" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
          </Row>

          <h3 style={{ textAlign: 'center', fontWeight: 'bold', marginBottom: 8 }}>
            पाणी पुरवठ्याची साधने (Water Supply Resources)
          </h3>

          <Table
            columns={waterSupplyresourses}
            dataSource={waterSypplytype}
            pagination={false}
            bordered
            size="small"
            style={{ marginBottom: 20 }}
          />
          <h3 style={{ textAlign: 'center', fontWeight: 'bold', marginBottom: 8 }}>प्रमुख पिके </h3>
          <Table
            dataSource={dataSource}
            columns={columns}
            pagination={false}
            bordered
            rowKey="key"
            style={{ marginBottom: 24 }}
          />
        </>
      ),
    },

    {
      title: '',
      content: (
        <div>
          <h2 style={{ fontWeight: 'bold', color: 'blue' }}>सार्वजनिक आणि सहकारी संस्था : </h2>
          <br />
          <Row>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No of Grampanchayat  is Required' },
                  { type: 'string', max: 12, message: 'No of Grampanchayat  should be upto 12 Characters' },
                ]}
                name={'grampanchayat'}
                label={<FormattedMessage id="gramAdarshTakta.grampanchayat" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No of PanchayatSamiti is Required' },
                  { type: 'string', max: 12, message: 'No of PanchayatSamiti should be upto 12 Characters' },
                ]}
                name={'panchayatSamiti'}
                label={<FormattedMessage id="gramAdarshTakta.panchayatSamiti" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No of Nyaypanchyayct is Required' },
                  { type: 'string', max: 12, message: 'No of Nyaypanchyayct should be upto 12 Characters' },
                ]}
                name={'nyaypanchyayct'}
                label={<FormattedMessage id="gramAdarshTakta.nyaypanchyayct" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No of Government Organizations is Required' },
                  {
                    type: 'string',
                    max: 12,
                    message: 'No of Government Organizations should be upto 12 Characters',
                  },
                ]}
                name={'GovOrg'}
                label={<FormattedMessage id="gramAdarshTakta.GovOrg" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>

            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No. Of E-seva kendra is Required' },
                  { type: 'string', max: 12, message: 'No. Of E-seva kendra should be upto 12 Characters' },
                ]}
                name={'eSevakendraNos'}
                label={<FormattedMessage id="gramAdarshTakta.eSevakendra" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No. Of policeStation is Required' },
                  { type: 'string', max: 12, message: 'No. Of policeStation should be upto 12 Characters' },
                ]}
                name={'policeStation'}
                label={<FormattedMessage id="gramAdarshTakta.policeStation" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No. Of Post Office is Required' },
                  { type: 'string', max: 12, message: 'No. Of Post Office should be upto 12 Characters' },
                ]}
                name={'postOffice'}
                label={<FormattedMessage id="gramAdarshTakta.postOffice" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No. Of Primary Schools is Required' },
                  { type: 'string', max: 12, message: 'No. Of Primary Schools should be upto 12 Characters' },
                ]}
                name={'primarySchool'}
                label={<FormattedMessage id="gramAdarshTakta.primarySchool" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No. Of Secondary Schools is Required' },
                  { type: 'string', max: 12, message: 'No. Of Secondary Schools should be upto 12 Characters' },
                ]}
                name={'secondarySchool'}
                label={<FormattedMessage id="gramAdarshTakta.secondarySchool" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>

            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No of MNadhyamik Schools is Required' },
                  { type: 'string', max: 12, message: 'No of MNadhyamik Schools should be upto 12 Characters' },
                ]}
                name={'madhyamikSchool'}
                label={<FormattedMessage id="gramAdarshTakta.madhyamikSchool" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputVarchar} />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No of colleges is Required' },
                  { type: 'string', max: 12, message: 'No of colleges should be upto 12 Characters' },
                ]}
                name={'colleges'}
                label={<FormattedMessage id="gramAdarshTakta.colleges" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputVarchar} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'Transportations is Required' },
                  { type: 'string', max: 50, message: 'Transportations should be upto 50 Characters' },
                ]}
                name={'transportations'}
                label={<FormattedMessage id="gramAdarshTakta.transportations" />}
              >
                <Input onKeyPress={KeyPressEvents.isInputChar} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>

            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No of Cooperative Factories is Required' },
                  {
                    type: 'string',
                    max: 12,
                    message: 'No of Cooperative Factories should be upto 12 Characters',
                  },
                ]}
                name={'CooperativeFactories'}
                label={<FormattedMessage id="gramAdarshTakta.CooperativeFactories" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputVarchar} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No. Of hospitals is Required' },
                  { type: 'string', max: 12, message: 'No. Of hospitals should be upto 12 Characters' },
                ]}
                name={'hospitals'}
                label={<FormattedMessage id="gramAdarshTakta.hospitals" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputNumber} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>

            <Col xl={4} lg={4} md={4} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'No of Ration shop is Required' },
                  { type: 'string', max: 12, message: 'No of Ration shop should be upto 12 Characters' },
                ]}
                name={'rashanshop'}
                label={<FormattedMessage id="gramAdarshTakta.rashanshop" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputVarchar} />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col xl={6} lg={6} md={6} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'Nearest Railway Station and Distance is Required' },
                  {
                    type: 'string',
                    max: 50,
                    message: 'Nearest Railway Station and Distance should be upto 50 Characters',
                  },
                ]}
                name={'NearestRailwayStationandDistance'}
                label={<FormattedMessage id="gramAdarshTakta.NearestRailwayStationandDistance" />}
              >
                <Input maxLength={50} onKeyPress={KeyPressEvents.isInputChar} />
              </Form.Item>
            </Col>
          </Row>

          <h3 style={{ fontWeight: 'bold', color: 'blue' }}>
            {' '}
            <FormattedMessage id="gramAdarshTakta.VillageOfficersName" />
          </h3>
          <Row>
            <Col xl={6} lg={6} md={6} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'Sarpanch name is Required' },
                  { type: 'string', max: 50, message: 'Sarpanch name should be upto 50 Characters' },
                ]}
                name={'sarpanch'}
                label={<FormattedMessage id="gramAdarshTakta.Sarpanch" />}
              >
                <Input maxLength={50} onKeyPress={KeyPressEvents.isInputChar} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={6} lg={6} md={6} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'Police Patil Name is Required' },
                  { type: 'string', max: 50, message: 'Police Patil Name should be upto 50 Characters' },
                ]}
                name={'PolicePatil'}
                label={<FormattedMessage id="gramAdarshTakta.PolicePatil" />}
              >
                <Input maxLength={50} onKeyPress={KeyPressEvents.isInputChar} />
              </Form.Item>
            </Col>
            <Col xl={1} lg={1} md={1} sm={1} xs={1}></Col>
            <Col xl={6} lg={6} md={6} sm={8} xs={8}>
              <Form.Item
                rules={[
                  { required: true, message: 'Kotval Name is Required' },
                  { type: 'string', max: 12, message: 'Kotval Name should be upto 12 Characters' },
                ]}
                name={'kotval'}
                label={<FormattedMessage id="gramAdarshTakta.kotval" />}
              >
                <Input maxLength={12} onKeyPress={KeyPressEvents.isInputChar} />
              </Form.Item>
            </Col>
          </Row>

          <h3>Please review your information before submitting</h3>
          <p>You can go back to previous steps to make changes if needed.</p>
        </div>
      ),
    },
  ];

  return (
    <>
      <Card>
        <Row>
          <Col xl={8} lg={8} md={8} sm={24} xs={24}></Col>
          <Col xl={8} lg={8} md={8} sm={24} xs={24}>
            <h2>
              <FormattedMessage id="gramAdarshTakta.heading" />
            </h2>
          </Col>
          <Col xl={8} lg={8} md={8} sm={24} xs={24}></Col>
        </Row>
        <VillageSelector
          pageType="withYear"
          setCodeVillage={setCodeVillage}
          setTextForVillage={setTextForVillage}
          onVillageChange={setVillage}
          yearChange={setRevenueYear}
          setIsNirank={setIsNirank}
        />
      </Card>

      <Card>
        <Steps current={currentStep} style={{ marginBottom: 24 }}>
          {steps.map((step) => (
            <Step key={step.title} title={step.title} />
          ))}
        </Steps>

        <Form
          form={form15}
          layout="vertical"
          onValuesChange={(changedValues, allValues) => {
            if (
              changedValues.malePopulation !== undefined ||
              changedValues.femalePopulation !== undefined
            ) {
              const male = parseInt(allValues.malePopulation) || 0;
              const female = parseInt(allValues.femalePopulation) || 0;
              form15.setFieldsValue({ totalPopulation: (male + female).toString() });
            }
          }}
        >
          <div className="steps-content">{steps[currentStep].content}</div>

          <div className="steps-action" style={{ marginTop: 24 }}>
            <Row>
              {currentStep > 0 && (
                <Col xs={2} sm={2} md={2} lg={2} xl={2}>
                  <Button onClick={prevStep}>Previous</Button>
                </Col>
              )}

              {currentStep < steps.length - 1 && (
                <Col xs={2} sm={2} md={2} lg={2} xl={2} offset={currentStep > 0 ? 1 : 0}>
                  <Button type="primary" onClick={nextStep}>
                    Next
                  </Button>
                </Col>
              )}

              {currentStep === steps.length - 1 && (
                <>
                  <Col xs={2} sm={2} md={2} lg={2} xl={2}>
                    <Button
                      type="primary"
                      loading={isLoading}
                      onClick={() => {
                        handleSubmit();
                      }}
                    >
                      <FormattedMessage id="formLanguage.button.save" />
                    </Button>
                  </Col>
                  <Col xl={1} lg={2} md={3} sm={4} xs={8}></Col>
                  <Col xl={2} lg={2} md={1} sm={1} xs={1}>
                    <Button
                      onClick={() => {
                        form15.resetFields();
                      }}
                      type="default"
                      style={{ color: 'white', backgroundColor: 'orange' }}
                    >
                      <FormattedMessage id="formLanguage.button.reset" />
                    </Button>
                  </Col>
                  <Col xl={1} lg={2} md={3} sm={4} xs={8}></Col>
                  <Col xl={2} lg={2} md={1} sm={1} xs={1}>
                    <Button
                      onClick={() => {
                        history.push({
                          pathname: '/form/village-form-15/table-form',
                        });
                      }}
                      type="danger"
                    >
                      <FormattedMessage id="formLanguage.button.cancel" />
                    </Button>
                  </Col>
                </>
              )}
            </Row>
          </div>
        </Form>
      </Card>
    </>
  );
}

export default GramAdarshChart;