string button.Verify_pan_DDE(String id,String loan_id,String app_type,String app_no)
{
//New Changes Code --------
flag = false;
failure_flag = false;
loanapp = zoho.crm.getRecordById("Accounts",id);
app = zoho.crm.getRecordById("Contacts",id);
loan_id = app.get("Account_Name").get("id");
app_type = app.get("Applicants_Type");
app_no = app.get("LAN_NO");
loan_id = app.get("Account_Name").get("id");
Pan_Profile_Signzy = zoho.crm.getOrgVariable("Pan_Profile_Signzy");
Aadhar4Value = ifnull(loanapp.get("Aadhar_last_4_digits"),"");
pan_vendor = "";
l_data = Map();
try 
{
	appno = 0;
	larec = zoho.crm.getRecordById("Accounts",loan_id);
	crec = app;
	laid = loan_id;
	arecids = ifnull(larec.getJSON("Applicant_Record_ID"),"");
	state = larec.get("State");
	info state;
	arecs_out = List();
	new = true;
	if(arecids.toString().len() > 0)
	{
		arids = arecids.toJSONList();
		for each  arid in arids
		{
			if(ifnull(arid.getJSON("app_no"),500) == ifnull(crec.getJSON("Applicant_No_LA"),0))
			{
				new = false;
			}
			appno = if(ifnull(arid.getJSON("app_no"),0) > appno,ifnull(arid.getJSON("app_no"),0),appno);
			arecs_out.add(arid);
		}
		if(new)
		{
			mp = Map();
			mp.put("rid",id);
			mp.put("state","draft");
			mp.put("app_no",if(ifnull(crec.getJSON("Applicant_No_LA"),0) > appno,ifnull(crec.getJSON("Applicant_No_LA"),0),appno) + 1);
			appno = ifnull(mp.getJSON("app_no"),0);
			arecs_out.add(mp);
		}
	}
	else
	{
		if(ifnull(crec.getJSON("Applicant_No_LA"),0) == 0)
		{
			mp = Map();
			mp.put("rid",id);
			mp.put("state","draft");
			mp.put("app_no",ifnull(crec.getJSON("Applicant_No_LA"),0) + 1);
			appno = ifnull(mp.getJSON("app_no"),0);
			arecs_out.add(mp);
		}
	}
	cmp = Map();
	if(ifnull(crec.getJSON("Applicant_No_LA"),0) == 0)
	{
		cmp.put("Applicant_No_LA",appno);
		l_data.put("contact_map",cmp);
		crup = zoho.crm.updateRecord("Contacts",id,cmp);
		l_data.put("contact_upresp_value",crup);
	}
	ump = Map();
	ump.put("Applicant_Record_ID",arecs_out);
	l_data.put("ump_map",ump);
	upresp = zoho.crm.updateRecord("Accounts",laid,ump);
	l_data.put("upresp_value",upresp);
}
catch (error)
{
	log_data = Map();
	log_data.put("Name","Function Error - Save as Draft - Application (Wizard)");
	log_data.put("Deluge_Function_Name","Verify Pan DDE : Button");
	log_data.put("Applicant",id);
	log_data.put("Loan_Application",laid);
	log_data.put("API","Function Error");
	log_data.put("Response",l_data.toString());
	log_data.put("Request",error.toString());
	zoho.crm.createRecord("Logger",log_data);
}
app_type = app.get("Applicants_Type");
app_no = app.get("LAN_NO");
fileid = app.get("Upload_PAN");
info fileid;
pan_number = "";
constitution = "";
pan_type = "";
return_message = "";
aadhar = app.get("Last_4_digit_aadhar");
if(app_type.equalsIgnoreCase("Co-applicant"))
{
	pan_number = app.get("Co_App_PAN_No");
	constitution = app.get("Co_Applicant_Constitution_Type");
	if(constitution != "" && constitution != null)
	{
		if(constitution.equalsIgnoreCase("Sole Proprietor"))
		{
			pan_type = "individual";
		}
		else
		{
			pan_type = "entity";
		}
	}
	else
	{
		pan_type = "individual";
	}
}
else if(app_type.equalsIgnoreCase("Guarantor"))
{
	pan_number = app.get("Guarantor_PAN_No");
	constitution = app.get("Guarantor_Constitution_Type");
	if(constitution != "" && constitution != null)
	{
		if(constitution.equalsIgnoreCase("Sole Proprietor"))
		{
			pan_type = "individual";
		}
		else
		{
			pan_type = "entity";
		}
	}
	else
	{
		pan_type = "individual";
	}
}
// CTLZ-67302-Changes
// if(fileid != "" && fileid != null)
// {
// CTLZ-67302-Changes - ends
// CTLZ-67302-Changes - Starts
/*
	if(fileid.getJSON("file_Id") == null)
	{
		previewUrl = fileid.getJSON("preview_Url");
		if(previewUrl != null && previewUrl != "")
		{
			WD_fielID = fileid.getJSON("preview_Url").getSuffix("file/");
			response1 = invokeurl
			[
				url :"https://download.zoho.in/v1/workdrive/download/" + WD_fielID
				type :GET
				connection:"zohocrmall"
			];
			base64_val_front = zoho.encryption.base64Encode(response1);
		}
	}
	else
	{
		response1 = invokeurl
		[
			url :"https://www.zohoapis.in/crm/v2/files?id=" + fileid.getJSON("file_Id")
			type :GET
			connection:"zohocrmall"
		];
		base64_val_front = zoho.encryption.base64Encode(response1);
	}
	// info base64_val;
	header_data = Map();
	//header_data.put("X-PB-ORG","73057798");
	header_data.put("X-SERVICE-NAME","ZohoCRM");
	header_data.put("X-SERVICE-ORG","60018094468");
	info header_data;
	details = Map();
	details.put("fileBase64",base64_val_front);
	// 	details.put("check_blur","true");
	// 	details.put("check_brightness","true");
	// 	details.put("hide_aadhar","false");
	// 	details.put("check_black_and_white","true");
	// 	details.put("mask_aadhar","false");
	// 	details.put("check_cut_card","true");
	// 	details.put("conf","true");
	details.put("pdfPassword","");
	details.put("requiredConfidence","true");
	details.put("requiredOcr","true");
	details.put("returnQualityChecks",{"ALL"});
	details.put("maskAadhaarImage","EIGHT_DIGITS");
	details.put("maskAadhaarText","EIGHT_DIGITS");
	details.put("responseType","URL");
	details.put("docTypes",{});
	//info details;
	execute = Map();
	execute.put("consent_obtained",true);
	execute.put("details",details);
	//info execute;
	lt = List();
	lt.add("execution_path");
	body = Map();
	body.put("data",execute);
	body.put("include",lt);
	// info body;
	loggermap = Map();
	loggermap.put("Request_Time",zoho.currenttime);
	response_front = invokeurl
	[
		url :"https://phonebridge.zoho.in/bfsibridge/v1/features/KYC_OCR/actions/plus_execute"
		type :POST
		parameters:body.toString()
		headers:header_data
		connection:"bfsibridgeusingoauth"
		content-type:"application/json"
	];
	info response_front;
	loggermap.put("Response_Time",zoho.currenttime);
	loggermap.put("API","PAN OCR");
	loggermap.put("Name","PAN OCR API");
	loggermap.put("Deluge_Function_Name","Verify Pan DDE : Button");
	loggermap.put("Loan_Application",{"id":loan_id});
	loggermap.put("Loan_Application_ID",loan_id.toString());
	// 	loggermap.put("Applicant",{"id":id});
	loggermap.put("Applicant_PAN",pan_number);
	loggermap.put("Application_Number",app_no);
	loggermap.put("Applicant_ID",id.toString());
	if(response_front.get("data").get("execution_status") == "executed")
	{
		ocr = response_front.get("data").get("execution_path").get(0).get("response").get("response_body").get("result").get("documents").get(0);
		if(ocr.get("ocrData").get("pan") != null)
		{
			pan_ocr = ocr.get("ocrData").get("pan").get("value");
			info pan_ocr;
			if(pan_ocr.equals(pan_number))
			{
				flag = true;
			}
			info ocr;
		}
		else
		{
			return_message = "Unable to fetch PAN details from uploaded image, Please upload a clear PAN image.";
		}
		loggermap.put("OCR_Response",ocr);
		loggermap.put("API_Call_Status","Success");
		loggermap.put("Time_Taken",(response_front.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
	}
	else
	{
		loggermap.put("API_Call_Status","Failed");
		return_message = "OCR api failed, please try again later.";
	}
	responsetFile = response_front.toFile("API Reponse.txt");
	responsetFile.setParamName("file");
	response_file = invokeurl
	[
		url :"https://www.zohoapis.in/crm/v3/files"
		type :POST
		files:responsetFile
		connection:"zohocrmall"
	];
	fileid2 = response_file.get("data").get(0).get("details").get("id");
	info fileid2;
	loggermap.put("API_Response_File",{{"file_id":fileid2}});
	info zoho.crm.createRecord("Logger",loggermap);
	response = Map();
	update = Map();
	if(return_message != "")
	{
		return return_message;
	} */
flag = true;
response = Map();
update = Map();
if(!flag)
{
	response.put("message","Pan number is not matching with pan image. Upload the correct pan number to proceed");
}
else
{
	pan_auth = false;
	pan_detail = zoho.crm.getOrgVariable("PAN_API_Name");
	info "verified";
	// 			Sivaranjani uncommented the below mentioned line for hardstop
	update.put("PAN_verification_Status","Yes");
	//PAN
	// 		if(pan_detail.equalsIgnoreCase("ON"))
	// 		{
	// Sivaranjani added for the Hardstop Dob Mismatch
	if(app_type.equalsIgnoreCase("Co-applicant"))
	{
		coapp_type = app.get("Co_Applicant_Type");
		info coapp_type;
		pos = coapp_type.indexOf("(");
		//entityPart = coapp_type.subString(0,pos - 1);
		entityPart = "";
		if(pos > 0)
		{
			entityPart = coapp_type.subString(0,pos - 1);
		}
		entityPart = coapp_type.toLowerCase();
		//codePart = coapp_type.subString(pos,coapp_type.length());
		//info entityPart;
		// Output: Entity
		//info codePart;
		// Output: (BLSNF)
		info entityPart;
		constitution_type = app.get("Co_Applicant_Constitution_Type");
		info constitution_type;
		dob = app.get("Co_App_Date_of_Birth");
		info dob;
		//dob = "";
	}
	//if(app_type.equalsIgnoreCase("Guarantor") || app_type.equalsIgnoreCase("Co-applicant") && entityPart == "Individual" && isNull(dob) || app_type.equalsIgnoreCase("Co-applicant") && entityPart == "Entity" && constitution_type == "Sole Proprietor" && isNull(dob) || app_type.equalsIgnoreCase("Co-applicant") && entityPart == "Entity" && constitution_type != "Sole Proprietor")
	if(app_type.equalsIgnoreCase("Guarantor") || app_type.equalsIgnoreCase("Co-applicant") && entityPart.contains("individual") && isNull(dob) || app_type.equalsIgnoreCase("Co-applicant") && entityPart.contains("entity") && constitution_type == "Sole Proprietor" && isNull(dob) || app_type.equalsIgnoreCase("Co-applicant") && entityPart.contains("entity") && constitution_type != "Sole Proprietor")
	{
		if(pan_number != "")
		{
			header_data = Map();
			header_data.put("X-SERVICE-NAME","ZohoCRM");
			header_data.put("X-SERVICE-ORG","60018094468");
			info header_data;
			details = Map();
			// Sivaranjani added for Aadhar match
			details.put("aadhaarMatch","Y");
			details.put("dob",null);
			details.put("name",null);
			details.put("address",null);
			details.put("getContactDetails","Y");
			details.put("isSalaried","Y");
			details.put("isDirector","Y");
			details.put("isSoleProp","Y");
			details.put("consent","Y");
			// 				details.put("fathersName","Y");
			details.put("PANStatus","Y");
			//Sivaranjani ended
			// 										Sivaranjani changed the request parameter
			// 		details.put("pan_id",pan_number);
			details.put("pan",pan_number);
			if(pan_type.equalsIgnoreCase("individual"))
			{
				// Sivaranjani changed the request parameter for bfs changes
				// 						details.put("aadhaar_last_four",aadhar);
				details.put("aadhaarLastFour",aadhar);
			}
			info details;
			execute = Map();
			execute.put("consent_obtained",true);
			execute.put("details",details);
			//info execute;
			lt = List();
			lt.add("execution_path");
			body = Map();
			body.put("data",execute);
			body.put("include",lt);
			// info body;
			loggermap = Map();
			loggermap.put("Request_Time",zoho.currenttime);
			info Pan_Profile_Signzy;
			if(Pan_Profile_Signzy == "ON")
			{
				info "Pan_Profile_Signzy";
				signzy_body = Map();
				signzy_header_data = Map();
				signzy_header_data.put("Authorization",standalone.get_api_token("signzy_pan_api"));
				signzy_header_data.put("x-client-unique-id","alankirubakar@chola.murugappa.com");
				info standalone.get_api_token("signzy_pan_api");
				signzy_body.put("panNumber",pan_number);
				signzy_body.put("getStatusInfo",true);
				url = "https://" + zoho.crm.getOrgVariable("Local_Onprem_WSO2") + ".chola.murugappa.com/cselsignzyapi/1.0.0/api/v3/panextensive";
				info url;
				pan_response = invokeurl
				[
					url :url
					type :POST
					parameters:signzy_body.toString()
					headers:signzy_header_data
					content-type:"application/json"
				];
				info pan_response;
				pan_vendor = "Signzy";
				pan_response = ifnull(standalone.CSEL_PANPROFILE_RESPONSE_TRANS(pan_response,aadhar),{}).toMap();
				info pan_response;
				try 
				{
					signzy_status = pan_response.get("data").get("execution_status");
					signzy_status_code = pan_response.get("data").get("statusCode");
					// Signzy failed -  NSDL
					if(signzy_status != "executed" || signzy_status_code == 102)
					{
						pan_response = standalone.pan_nsdl(id,"Contacts");
						info "NSDL response: " + pan_response;
						nsdl_status = pan_response.get("data").get("execution_status");
						nsdl_error = ifnull(pan_response.get("data").get("error_code"),"");
						if(nsdl_status == "failed")
						{
							// Name mismatch ->
							if(nsdl_error == "NAME_MISMATCH")
							{
								los_full_name = (ifnull(loanapp.get("Lead_First_Name"),"") + " " + ifnull(loanapp.get("Lead_Middle_Name"),"") + " " + ifnull(loanapp.get("Lead_Last_Name"),"")).trim().replaceAll(" +"," ");
								info "test";
								return "LOS Full Name ('" + los_full_name + "') does not match with the NSDL/ITD Full Name. Please enter the exact full name provided to ITD/NSDL at the time of PAN application and retry PAN verification by clicking the 'Verify PAN' button";
							}
							else if(nsdl_error == "PAN_INVALID")
							{
								return "PAN details do not match NSDL/ITD records. Please verify and retry PAN verification.";
							}
							else if(nsdl_error == "PAN_NOT_LINKED")
							{
								return "PAN is not linked with Aadhaar. Please complete the linking process and retry PAN verification.";
							}
							else
							{
								return "NSDL API failed: " + nsdl_error;
							}
						}
						pan_vendor = "NSDL - CO";
					}
				}
				catch (e)
				{
					info "NSDL ERROR " + e;
				}
			}
			else
			{
				pan_response = invokeurl
				[
					url :"https://phonebridge.zoho.in/bfsibridge/v1/features/PAN/actions/execute"
					type :POST
					parameters:body.toString()
					headers:header_data
					connection:"bfsibridgeusingoauth"
					content-type:"application/json"
				];
				info pan_response;
			}
			loggermap.put("Response_Time",zoho.currenttime);
			loggermap.put("API","PAN");
			loggermap.put("Name","PAN API Response");
			loggermap.put("vendor",pan_vendor);
			loggermap.put("Deluge_Function_Name","Verify Pan DDE : Button");
			loggermap.put("Loan_Application_ID",loan_id.toString());
			loggermap.put("Applicant_PAN",pan_number);
			loggermap.put("Loan_Application",{"id":loan_id});
			loggermap.put("Applicant_ID",id.toString());
			loggermap.put("Application_Number",app_no);
			loggermap.put("Response",pan_response);
			try 
			{
				//cf fixes
				execution_path = pan_response.get("data").get("execution_path");
				if(execution_path != null && execution_path.size() > 0)
				{
					loggermap.put("Time_Taken",(pan_response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
				}
			}
			catch (e)
			{
				info e;
			}
			pan_condition = pan_response.get("data").get("execution_status");
			if(pan_condition != "failed")
			{
				loggermap.put("API_Call_Status","Success");
			}
			else
			{
				failure_flag = true;
				loggermap.put("API_Call_Status","Failed");
			}
			info zoho.crm.createRecord("Logger",loggermap);
			if(pan_condition != "failed" && !failure_flag)
			{
				//pos pan api-------------------------------------
				//ECD_Starts
				if(1 = 2)
				{
					try 
					{
						bfsi_bridge_domain = zoho.crm.getOrgVariable("BFSIBridgeDomain");
						panmp = Map();
						panmp.put("pan",pan_number);
						pdetails = Map();
						pdetails.put("details",panmp);
						data = Map();
						data.put("data",pdetails);
						data.put("include",{"execution_path"});
						resp_pos_pan_search = Map();
						loggermap = Map();
						loggermap.put("Request_Time",zoho.currenttime);
						resp_pos_pan_search = invokeurl
						[
							url :bfsi_bridge_domain + "/v1/features/CHOLA_INTERNAL/actions/pos_pan_search"
							type :POST
							parameters:data.toString()
							connection:"bfsibridgeusingoauth"
							content-type:"application/json"
						];
						loggermap.put("Response_Time",zoho.currenttime);
						loggermap.put("API","pos_pan_search API");
						loggermap.put("Name","PAN Existing Customer Check");
						loggermap.put("Deluge_Function_Name","Verify Pan DDE : Button");
						loggermap.put("Loan_Application_ID",loan_id);
						loggermap.put("Applicant_PAN",pan_number);
						loggermap.put("Application_Number",app_no);
						loggermap.put("Applicant_ID",id.toString());
						if(resp_pos_pan_search.toString().len() < 31990)
						{
							loggermap.put("Response",resp_pos_pan_search.toString());
						}
						else
						{
							responsetFile = resp_pos_pan_search.toFile("API Reponse.txt");
							responsetFile.setParamName("file");
							response_file = invokeurl
							[
								url :"https://www.zohoapis.in/crm/v3/files"
								type :POST
								files:responsetFile
								connection:"zohocrmall"
							];
							fileid2 = response_file.get("data").get(0).get("details").get("id");
							info "3 > line 98 > " + fileid2;
							loggermap.put("API_Response_File",{{"file_id":fileid2}});
						}
						// 			info "39 > line 570 > " + resp_pos_pan_search;
						api_response = true;
						if(resp_pos_pan_search.toString().len() > 0)
						{
							if(resp_pos_pan_search.containKey("code"))
							{
								if(ifnull(resp_pos_pan_search.getJSON("code"),"") != "FEATURE_NOT_CONFIGURED")
								{
									api_response = false;
									loggermap.put("API_Call_Status","Failed");
									loggermap.put("Error_message",ifnull(resp_pos_pan_search.getJSON("code"),""));
								}
								else
								{
									loggermap.put("API_Call_Status","Failed");
									loggermap.put("Error_message","FEATURE_NOT_CONFIGURED");
								}
							}
						}
						else
						{
							api_response = false;
							loggermap.put("API_Call_Status","Failed");
							loggermap.put("Error_message","API response empty!");
						}
						info resp_pos_pan_search;
						if(api_response)
						{
							if(resp_pos_pan_search.get("data").get("execution_status") != "executed")
							{
								api_response = false;
								loggermap.put("API_Call_Status","Failed");
								loggermap.put("Error_message",ifnull(ifnull(ifnull(ifnull(ifnull(resp_pos_pan_search.getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),List()));
							}
						}
						if(api_response)
						{
							loggermap.put("API_Call_Status","Success");
							response_body = ifnull(ifnull(ifnull(ifnull(ifnull(resp_pos_pan_search.getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),List());
							info "40 > line 582 > " + "Existing_Chola_Customer record count >> " + response_body.size();
							sfl = List();
							c = 0;
							try 
							{
								for each  crec in response_body
								{
									// 						info "41 > line 589 > " + c;
									// 						info "42 > line 590 > " + crec;
									if(c < 75)
									{
										sfmp = Map();
										sfmp.put("LAN_NO",ifnull(crec.getJSON("AGREEMENTNO"),""));
										sfmp.put("Type_of_Loan",ifnull(crec.getJSON("product_desc"),"").toString().replaceAll("[\\n\\r]",""));
										// 									sfmp.put("Applicants_Type",ifnull(crec.getJSON("APPLICANT_TYPE"),""));
										if(ifnull(crec.getJSON("pan_no"),"") == pan_number)
										{
											sfmp.put("Applicants_Type","Applicant");
										}
										else if(ifnull(crec.getJSON("COAPPLICANT_PAN_NO"),"") == pan_number)
										{
											sfmp.put("Applicants_Type","Co-applicant");
										}
										else if(ifnull(crec.getJSON("GUARANTOR_PAN_NO"),"") == pan_number)
										{
											sfmp.put("Applicants_Type","Guarantor");
										}
										sfmp.put("Applicant_Name",ifnull(crec.getJSON("CUSTOMERNAME"),""));
										AGR_AUTH_DATE = ifnull(crec.getJSON("AGR_AUTH_DATE"),"");
										sfmp.put("Loan_Start_Date",if(AGR_AUTH_DATE.toString().len() > 0,AGR_AUTH_DATE.toString("yyyy-MM-dd"),AGR_AUTH_DATE));
										CLOSUREDATE = ifnull(crec.getJSON("CLOSUREDATE"),"");
										sfmp.put("Loan_End_Date",if(CLOSUREDATE.toString().len() > 0,CLOSUREDATE.toString("yyyy-MM-dd"),CLOSUREDATE));
										sfmp.put("Loan_Status",if(ifnull(crec.getJSON("AGREEMENT_STATUS"),"") == "A","Active",if(ifnull(crec.getJSON("AGREEMENT_STATUS"),"") == "C","Closed","")));
										sfmp.put("Sanction_Amount",ifnull(crec.getJSON("AMTFIN"),""));
										sfmp.put("POS",ifnull(crec.getJSON("POS"),""));
										sfmp.put("Tenure",ifnull(crec.getJSON("Tenure"),""));
										sfmp.put("ROI",ifnull(crec.getJSON("ROI"),""));
										sfmp.put("EMI",ifnull(crec.getJSON("EMI"),""));
										sfl.add(sfmp);
									}
									else
									{
										break;
									}
									c = c + 1;
								}
								if(sfl.size() <= 75)
								{
									if(c > 0)
									{
										update.put("Existing_customer",true);
									}
									update.put("Existing_CSEL_Customer",sfl);
								}
							}
							catch (err)
							{
								info "45 > line 617 > " + err;
							}
						}
						info "Logger Create 4> " + zoho.crm.createRecord("Logger",loggermap);
						//ECD_Ends
					}
					catch (pos_err)
					{
					}
				}
				//pos pan api-------------------------------------
				update.put("PAN_verification_Status","Yes");
				pan_response = pan_response.get("data").get("execution_path").get(0).get("response").get("response_body").get("result");
				aadhar_match_flag = pan_response.get("aadhaarMatch");
				aadhaar_linked = pan_response.get("aadhaarLinked");
				if(aadhaar_linked == null)
				{
					aadhaar_linked = false;
				}
				// 				if(aadhar_match_flag == null)
				// 				{
				// 					aadhar_match_flag = false;
				// 				}
				if(pan_type.equalsIgnoreCase("individual"))
				{
					if(!aadhaar_linked)
					{
						aadhar_match_flag = true;
					}
					if(ifnull(aadhar_match_flag,true))
					{
						if(app_type.equalsIgnoreCase("Co-applicant"))
						{
							//update.put("Is_Aadhar_Linked",pan_response.get("data").get("result").get("aadhaar_linked"));
							if(pan_response.get("aadhaarLinked") != null)
							{
								if(pan_response.get("aadhaarLinked"))
								{
									update.put("Is_Aadhar_Linked","Yes");
								}
								else
								{
									update.put("Is_Aadhar_Linked","No");
								}
							}
							else
							{
								update.put("Is_Aadhar_Linked","No");
							}
							if(aadhar_match_flag != null)
							{
								if(aadhar_match_flag)
								{
									update.put("Aadhar_Matched","Yes");
								}
								else
								{
									update.put("Aadhar_Matched","No");
								}
							}
							else
							{
								update.put("Aadhar_Matched","No");
							}
							update.put("Co_Applicant_Name",pan_response.get("name"));
							update.put("Co_Applicant_Middle_Name",pan_response.get("middleName"));
							update.put("Co_Applicant_Last_Name",pan_response.get("lastName"));
							// name logic
							if(pan_response.get("firstName") == "" || pan_response.get("firstName") == null)
							{
								update.put("Co_Applicant_Middle_Name","");
								update.put("Co_Applicant_Last_Name","");
								names = pan_response.get("name").toList(" ");
								//sandhya - Regx for co applicant & Guarantor first name- CTLZ-30163
								update.put("Co_Applicant_First_Name",names.get(0).replaceAll('[^a-zA-Z0-9]',' '));
								len = names.size();
								if(names.size() > 1)
								{
									update.put("Co_Applicant_Last_Name",names.get(len - 1));
								}
								if(names.size() > 2)
								{
									l = 0;
									middle_name = "";
									for each  nam in names
									{
										len = names.size();
										if(l != 0 && l != len - 1)
										{
											middle_name = middle_name + nam;
										}
										l = l + 1;
									}
								}
							}
							else
							{
								update.put("Co_Applicant_First_Name",pan_response.get("firstName").replaceAll('[^a-zA-Z0-9]',' '));
							}
							// name logic
							if(pan_response.get("gender") == 'male')
							{
								update.put("Co_Applicant_Gender","Male");
							}
							else if(pan_response.get("gender") == 'female')
							{
								update.put("Co_Applicant_Gender","Female");
							}
							else if(pan_response.get("gender") == 'others')
							{
								update.put("Co_Applicant_Gender","Others");
							}
							dob1 = pan_response.get("dob");
							dd = dob1.subString(8,10);
							mm = dob1.subString(5,7);
							yy = dob1.subString(0,4);
							dob1 = yy + '-' + mm + '-' + dd;
							update.put("Co_App_Date_of_Birth",dob1);
							if(!isNull(constitution) && constitution != "Sole Proprietor")
							{
								update.put("Co_Applicant_Entity_Name",pan_response.get("name"));
							}
						}
						else if(app_type.equalsIgnoreCase("Guarantor"))
						{
							//update.put("Is_Aadhar_Linked",pan_response.get("data").get("result").get("aadhaar_linked"));
							if(pan_response.get("aadhaarLinked") != null)
							{
								if(pan_response.get("aadhaarLinked"))
								{
									update.put("Is_Aadhar_Linked","Yes");
								}
								else
								{
									update.put("Is_Aadhar_Linked","No");
								}
							}
							else
							{
								update.put("Is_Aadhar_Linked","No");
							}
							if(aadhar_match_flag != null)
							{
								if(aadhar_match_flag)
								{
									update.put("Aadhar_Matched","Yes");
								}
								else
								{
									update.put("Aadhar_Matched","No");
								}
							}
							else
							{
								update.put("Aadhar_Matched","No");
							}
							update.put("Guarantor_First_Name",pan_response.get("firstName"));
							update.put("Guarantor_Name",pan_response.get("name"));
							update.put("Guarantor_Middle_Name",pan_response.get("middleName"));
							update.put("Guarantor_Last_Name",pan_response.get("lastName"));
							// name logic
							if(pan_response.get("firstName") == "" || pan_response.get("firstName") == null)
							{
								update.put("Guarantor_Middle_Name","");
								update.put("Guarantor_Last_Name","");
								names = pan_response.get("name").toList(" ");
								update.put("Guarantor_First_Name",names.get(0).replaceAll('[^a-zA-Z0-9]',' '));
								len = names.size();
								if(names.size() > 1)
								{
									update.put("Guarantor_Last_Name",names.get(len - 1));
								}
								if(names.size() > 2)
								{
									l = 0;
									middle_name = "";
									for each  nam in names
									{
										len = names.size();
										if(l != 0 && l != len - 1)
										{
											middle_name = middle_name + nam;
										}
										l = l + 1;
									}
									// 										}
								}
							}
							else
							{
								update.put("Guarantor_First_Name",pan_response.get("firstName").replaceAll('[^a-zA-Z0-9]',' '));
							}
							// name logic
							if(pan_response.get("gender") == 'male')
							{
								update.put("Guarantor_Gender","Male");
							}
							else if(pan_response.get("gender") == 'female')
							{
								update.put("Guarantor_Gender","Female");
							}
							else if(pan_response.get("gender") == 'others')
							{
								update.put("Guarantor_Gender","Others");
							}
							dob1 = pan_response.get("dob");
							dd = dob1.subString(8,10);
							mm = dob1.subString(5,7);
							yy = dob1.subString(0,4);
							dob1 = yy + '-' + mm + '-' + dd;
							update.put("Guarantor_Date_of_Birth",dob1);
							if(!isNull(constitution) && constitution != "Sole Proprietor")
							{
								update.put("Guarantor_Entity_Name",pan_response.get("name"));
							}
						}
					}
					else
					{
						info zoho.crm.updateRecord("Contacts",id,{"Rejected_PAN":true});
						curr_stage = larec.get("Application_Stage");
						app_stage = curr_stage;
						if(curr_stage == "Credit Journey")
						{
							app_stage = larec.get("Current_Approval_stage");
						}
						info zoho.crm.updateRecord("Accounts",loan_id,{"Application_Status":"Rejected","Reject_Code":"REJINVALIDAADHAR","Rejected_Stage":app_stage},{"trigger":{"workflow"}});
						//"Application_Stage":"Rejected"
						try 
						{
							reject_comment = "System Reject on Aadhar Mismatch of " + larec.get("Account_Name") + " Applicant. Case cannot be proceeded.";
							rejection_codes_string = "";
							response_rejected = invokeurl
							[
								url :"https://www.zohoapis.in/crm/v2/functions/reject_record_create2/actions/execute?auth_type=oauth&loan_id=" + loan_id + "&type_of_rejection=aadhar mismatch&rules=" + rejection_codes_string.toString() + "&app_stage_loan=" + curr_stage + "&type_of_applicant=" + app_type + "&reject_comments=" + reject_comment
								type :POST
								connection:"zohocrmall"
							];
							info "response_rejected" + response_rejected;
						}
						catch (reject_e)
						{
						}
						//openUrl("https://crm.zoho.in/","parent window");
						response = Map();
						if(app.get("Applicants_Type") == "Co-applicant")
						{
							response.put("acknowledgment",{"title":"","content":"System Reject on Aadhar Mismatch of Co-applicant. Case cannot be proceeded. Kindly click on 'Okay' button to navigate Listing Page","onAccept":{"action_type":"invoke_url","properties":{"url":"https://crm.zoho.in/crm/org60018094468/tab/Accounts/custom-view/419602000029418109/list","open_in":"same window"}}});
						}
						else if(app.get("Applicants_Type") == "Guarantor")
						{
							response.put("acknowledgment",{"title":"","content":"System Reject on Aadhar Mismatch of Guarantor. Case cannot be proceeded. Kindly click on 'Okay' button to navigate Listing Page","onAccept":{"action_type":"invoke_url","properties":{"url":"https://crm.zoho.in/crm/org60018094468/tab/Accounts/custom-view/419602000029418109/list","open_in":"same window"}}});
						}
						info response.toString();
						return response.toString();
						//return "Loan application rejected due to Aadhar mismatch. Kindly click on 'Back to Loan Applications' button to navigate Listing Page.";
					}
				}
				else if(pan_type.equalsIgnoreCase("entity"))
				{
					if(app_type.equalsIgnoreCase("Co-applicant"))
					{
						update.put("Co_Applicant_Entity_Name",pan_response.get("name"));
					}
					else if(app_type.equalsIgnoreCase("Guarantor"))
					{
						update.put("Guarantor_Entity_Name",pan_response.get("name"));
						info update;
					}
				}
				if(pan_type.equalsIgnoreCase("Individual"))
				{
					dob1 = pan_response.get("dob");
					dd = dob1.subString(8,10);
					mm = dob1.subString(5,7);
					yy = dob1.subString(0,4);
					agecheck = dd + '-' + mm + '-' + yy;
					try 
					{
						agecheck = agecheck.toDate("dd-MM-yyyy");
					}
					catch (e)
					{
						info "catch at 362:" + e;
					}
					age = 0;
					birthYear = agecheck.getYear();
					info birthYear;
					currentYear = zoho.currentdate.getYear();
					yearsDifference = currentYear - birthYear;
					birthdayThisYear = agecheck.addYear(yearsDifference);
					if(birthdayThisYear <= zoho.currentdate)
					{
						age = yearsDifference;
					}
					else
					{
						age = yearsDifference - 1;
					}
					try 
					{
						age_master_fetch_failed = true;
						age_master_req = Map();
						age_master_req.put("loan_id",loan_id);
						age_master_req.put("from","CF:Verify Pan DDE");
						if(app_type.equalsIgnoreCase("Co-applicant"))
						{
							age_master_req.put("applicant_type",app_type);
							age_master_req.put("employment_type",app.getJSON("Co_Applicant_Employment_Type"));
							age_master_req.put("constitution_type",app.getJSON("Co_Applicant_Constitution_Type"));
							age_master_req.put("financial",app.getJSON("Co_Applicant_Type"));
						}
						else if(app_type.equalsIgnoreCase("Guarantor"))
						{
							age_master_req.put("applicant_type",app_type);
							age_master_req.put("employment_type",app.getJSON("Guarantor_Employment_Type"));
							age_master_req.put("constitution_type",app.getJSON("Guarantor_Constitution_Type"));
							age_master_req.put("financial",app.getJSON("Guarantor_Type"));
						}
						age_master_dev_res = invokeurl
						[
							url :"https://www.zohoapis.in/crm/v2/functions/age_master_dev/actions/execute?auth_type=oauth&age_master_req=" + age_master_req + "&action=get_min_max_age"
							type :POST
							connection:"zohocrmall"
						];
						info "age_master_dev_res:" + age_master_dev_res;
						if(age_master_dev_res.get("code") == "success")
						{
							age_master_dev_res = age_master_dev_res.get("details").get("output").toMap();
							if(ifnull(age_master_dev_res.get("status"),false) == true)
							{
								age_limit_min = ifnull(age_master_dev_res.get("min_age"),0).toNumber();
								age_limit_max = ifnull(age_master_dev_res.get("max_age"),0).toNumber();
								if(age_limit_min > 0 && age_limit_max > 0)
								{
									age_master_fetch_failed = false;
								}
							}
						}
					}
					catch (e)
					{
						info "catch in new age master:" + e;
					}
					if(age_master_fetch_failed)
					{
						info "age_master_fetch_failed:" + age_master_fetch_failed;
						return "Error Occurred. Please Contact CRM Administrator";
					}
					info "age:" + age;
					info "age_limit_min:" + age_limit_min;
					info "age_limit_max:" + age_limit_max;
					// 					CTLZ-28041 M Izzath Suhail Coapp max age 25/04/2025
					// 				if(app.get("Applicants_Type") == "Applicant")
					// 					{
					if(age.toNumber() < age_limit_min.toNumber() || age.toNumber() > age_limit_max.toNumber())
					{
						if(app.get("Applicants_Type") == "Applicant")
						{
							response = Map();
							curr_stage = larec.get("Application_Stage");
							app_stage = curr_stage;
							if(curr_stage == "Credit Journey")
							{
								app_stage = larec.get("Current_Approval_stage");
							}
							// 						age maximum
							type_of_rejection = "age maximum";
							Reject_Code = "REJMAXAGE";
							reject_msg = "Maximum Age";
							if(age.toNumber() < age_limit_min.toNumber())
							{
								type_of_rejection = "age minimum";
								Reject_Code = "REJMINAGE";
								reject_msg = "Minimum Age";
							}
							// 						REJMAXAGE,REJMINAGE
							reject_comment = app_type + " is not eligible as per age norms.";
							response.put("message",app_type + " is not eligible as per age norms.");
							info zoho.crm.updateRecord("Contacts",id,{"Rejected_PAN":true});
							info zoho.crm.updateRecord("Accounts",loan_id,{"Application_Status":"Rejected","Reject_Code":Reject_Code,"Rejected_Stage":app_stage},{"trigger":{"workflow"}});
							//"Application_Stage":"Rejected"
							try 
							{
								rejection_codes_string = "";
								response_rejected = invokeurl
								[
									url :"https://www.zohoapis.in/crm/v2/functions/reject_record_create2/actions/execute?auth_type=oauth&loan_id=" + loan_id + "&type_of_rejection=" + type_of_rejection + "&rules=" + rejection_codes_string.toString() + "&app_stage_loan=" + curr_stage + "&type_of_applicant=" + app_type + "&reject_comments=" + reject_comment
									type :POST
									connection:"zohocrmall"
								];
								info "response_rejected" + response_rejected;
							}
							catch (reject_e)
							{
							}
							//openUrl("https://crm.zoho.in/","parent window");
							response = Map();
							if(app.get("Applicants_Type") == "Co-applicant")
							{
								response.put("acknowledgment",{"title":"","content":"System Reject on " + reject_msg + " norms which is not met for Co-applicant. Case cannot be proceeded. Kindly click on 'Okay' button to navigate Listing Page","onAccept":{"action_type":"invoke_url","properties":{"url":"https://crm.zoho.in/crm/org60018094468/tab/Accounts/custom-view/419602000029418109/list","open_in":"same window"}}});
							}
							else if(app.get("Applicants_Type") == "Guarantor")
							{
								response.put("acknowledgment",{"title":"","content":"System Reject on " + reject_msg + " norms which is not met for Guarantor. Case cannot be proceeded. Kindly click on 'Okay' button to navigate Listing Page","onAccept":{"action_type":"invoke_url","properties":{"url":"https://crm.zoho.in/crm/org60018094468/tab/Accounts/custom-view/419602000029418109/list","open_in":"same window"}}});
							}
							info response.toString();
							return response.toString();
						}
						else
						{
							info "update prop";
							info zoho.crm.updateRecord("Contacts",id,update);
						}
					}
					else
					{
						info zoho.crm.updateRecord("Contacts",id,update);
					}
				}
				else
				{
					info zoho.crm.updateRecord("Contacts",id,update);
				}
			}
		}
		if(failure_flag)
		{
			info "hi";
			header_data = Map();
			header_data.put("X-SERVICE-NAME","ZohoCRM");
			header_data.put("X-SERVICE-ORG","60018094468");
			info header_data;
			details = Map();
			details.put("pan_id",pan_number);
			info details;
			execute = Map();
			execute.put("consent_obtained",true);
			execute.put("details",details);
			//info execute;
			lt = List();
			lt.add("execution_path");
			body = Map();
			body.put("data",execute);
			body.put("include",lt);
			// info body;
			loggermap = Map();
			loggermap.put("Request_Time",zoho.currenttime);
			pan_response = invokeurl
			[
				url :"https://phonebridge.zoho.in/bfsibridge/v1/features/PAN/actions/auth"
				type :POST
				parameters:body.toString()
				headers:header_data
				connection:"bfsibridgeusingoauth"
				content-type:"application/json"
			];
			info pan_response;
			loggermap.put("Response_Time",zoho.currenttime);
			loggermap.put("API","PAN Authentication");
			loggermap.put("Name","PAN API Response");
			// log_data.put("Deluge_Function_Name","Verify Pan DDE : Button");
			loggermap.put("vendor",pan_vendor);
			loggermap.put("Loan_Application_ID",loan_id);
			loggermap.put("Applicant_PAN",pan_number);
			loggermap.put("Application_Number",app_no);
			loggermap.put("Response",pan_response);
			loggermap.put("Applicant_ID",id);
			if(pan_response.get("data").get("execution_status") != "failed")
			{
				loggermap.put("API_Call_Status","Success");
				loggermap.put("Time_Taken",(pan_response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
			}
			else
			{
				loggermap.put("API_Call_Status","Failed");
				response = Map();
				error_message = pan_response.get("data").get("execution_path").get(0).get("response").get("response_body").get("error");
				if(error_message == null)
				{
					error_message = pan_response.get("data").get("execution_path").get(0).get("response").get("status");
					error_message = "Status: " + error_message;
				}
				response.put("message","PAN API Failed due to " + error_message);
			}
			info zoho.crm.createRecord("Logger",loggermap);
			if(pan_response.get("data").get("execution_status") != "failed")
			{
				update.put("PAN_verification_Status","Yes");
				update.put("Pan_authentication",true);
				info "pan auth";
				name_val = pan_response.get("data").get("result").get("name");
				if(pan_type.equalsIgnoreCase("individual"))
				{
					pan_auth = true;
					info name_val;
					names = name_val.toList(" ");
					info names;
					first_name = names.get(0);
					middle_name = "";
					last_name = "";
					if(names.size() > 2)
					{
						info "no middle name";
						l = 0;
						middle_name = "";
						for each  nam in names
						{
							len = names.size();
							info len;
							if(l != 0 && l != len - 1)
							{
								info nam;
								middle_name = middle_name + nam;
							}
							l = l + 1;
						}
						last_name = names.get(len - 1);
					}
					else if(names.size() == 2)
					{
						len = names.size();
						info len;
						last_name = names.get(len - 1);
					}
					info first_name;
					info middle_name;
					info last_name;
					if(app_type.equalsIgnoreCase("Co-applicant"))
					{
						update.put("Co_Applicant_Name",name_val);
						update.put("Co_Applicant_Middle_Name",middle_name);
						update.put("Co_Applicant_Last_Name",last_name);
						update.put("Co_Applicant_First_Name",first_name.replaceAll('[^a-zA-Z0-9]',' '));
					}
					else if(app_type.equalsIgnoreCase("Guarantor"))
					{
						update.put("Guarantor_First_Name",first_name.replaceAll('[^a-zA-Z0-9]',' '));
						update.put("Guarantor_Name",name_val);
						update.put("Guarantor_Middle_Name",middle_name);
						update.put("Guarantor_Last_Name",last_name);
					}
				}
				else if(pan_type.equalsIgnoreCase("entity"))
				{
					if(app_type.equalsIgnoreCase("Co-applicant"))
					{
						update.put("Co_Applicant_Entity_Name",name_val);
					}
					else if(app_type.equalsIgnoreCase("Guarantor"))
					{
						update.put("Guarantor_Entity_Name",name_val);
						info update;
					}
				}
				// 				Sivaranjani commented the below mentioned line
				// 				info zoho.crm.updateRecord("Contacts",id,update);
			}
		}
		//added by prathiba
		info "Prathi code executing";
		rejectrelookflag = larec.get("Reject_Relook");
		epochSeconds = (zoho.currenttime.toLong() / 1000).toLong();
		get_api_domain_wso2 = zoho.crm.getOrgVariable("Local_Cloud_WSO2");
		capig_token = standalone.get_api_token(get_api_domain_wso2);
		if(rejectrelookflag)
		{
			headersMap = Map();
			headersMap.put("Authorization",capig_token);
			headersMap.put("Content-Type","application/json");
			clientDataMap = Map();
			clientDataMap.put("caseId","123456789");
			bodyMap = Map();
			bodyMap.put("consent","Y");
			bodyMap.put("name","Rahul Kumar");
			bodyMap.put("consentTime",epochSeconds.tostring());
			// <-- Auto Timestamp Added
			bodyMap.put("consentText","Agreed");
			bodyMap.put("clientData",clientDataMap);
			// =======================
			// Invoke URL
			// =======================
			response = invokeurl
			[
				url :"https://" + get_api_domain_wso2 + ".chola.murugappa.com/tcselkarzaapi/1.0.0/v3/aadhaar-consent"
				type :POST
				parameters:bodyMap.toString()
				headers:headersMap
			];
			accesskey = response.get("result").get("accessKey");
			headersMap = Map();
			headersMap.put("Authorization",capig_token);
			headersMap.put("Content-Type","application/json");
			clientDataMap = Map();
			clientDataMap.put("caseId","123456789");
			info bodyMap;
			// ADD SIGN G
			if(Pan_Profile_Signzy == "ON")
			{
				info "Pan_Profile_Signzy";
				signzy_body = Map();
				signzy_header_data = Map();
				signzy_header_data.put("Authorization",standalone.get_api_token("signzy_pan_api"));
				signzy_header_data.put("x-client-unique-id","alankirubakar@chola.murugappa.com");
				signzy_header_data.put("overrideinternaldata",true);
				info standalone.get_api_token("signzy_pan_api");
				signzy_body.put("panNumber",pan_number);
				signzy_body.put("getStatusInfo",true);
				url = "https://" + zoho.crm.getOrgVariable("Local_Onprem_WSO2") + ".chola.murugappa.com/cselsignzyapi/1.0.0/api/v3/panextensive";
				info url;
				pan_response = invokeurl
				[
					url :url
					type :POST
					parameters:signzy_body.toString()
					headers:signzy_header_data
					content-type:"application/json"
				];
				info pan_response;
                pan_vendor = "SIGNZY";
				pan_response = ifnull(standalone.aadhar_link_response_mapper(pan_response,Aadhar4Value),{}).toMap();
				response = pan_response;
				// Signzy failed -  NSDL
				signzy_code = pan_response.get("data").get("signzy").get("code");
				signzy_status = "";
				if(signzy_status != "executed" || signzy_status_code == 102)
				{
					pan_response = standalone.pan_nsdl(id,"Contacts");
					info "NSDL response: " + pan_response;
					pan_vendor = "NSDL";
					nsdl_status = pan_response.get("data").get("execution_status");
					nsdl_error = ifnull(pan_response.get("data").get("error_code"),"");
					if(nsdl_status == "failed")
					{
						// Name mismatch ->
						if(nsdl_error == "NAME_MISMATCH")
						{
							los_full_name = (ifnull(app.get("Co_Applicant_First_Name"),"") + " " + ifnull(app.get("Co_Applicant_Middle_Name"),"") + " " + ifnull(app.get("Co_Applicant_Last_Name"),"")).trim().replaceAll(" +"," ");
							info "test";
							return "LOS Full Name ('" + los_full_name + "') does not match with the NSDL/ITD Full Name. Please enter the exact full name provided to ITD/NSDL at the time of PAN application and retry PAN verification by clicking the 'Verify PAN' button";
						}
						else if(nsdl_error == "PAN_INVALID")
						{
							return "PAN details do not match NSDL/ITD records. Please verify and retry PAN verification.";
						}
						else if(nsdl_error == "PAN_NOT_LINKED")
						{
							return "PAN is not linked with Aadhaar. Please complete the linking process and retry PAN verification.";
						}
						else
						{
							return "NSDL failed: " + nsdl_error;
						}
					}
				}
			}
			else
			{
				bodyMap = Map();
				bodyMap.put("pan",pan_number);
				bodyMap.put("aadhaarNo",ifnull(larec.get("Full_Aadhar_Number"),""));
				bodyMap.put("consent","Y");
				bodyMap.put("accessKey",accesskey);
				bodyMap.put("clientData",clientDataMap);
				response = invokeurl
				[
					url :"https://" + get_api_domain_wso2 + ".chola.murugappa.com/tcselkarzaapi/1.0.0/v3/pan-aadhaar-link"
					type :POST
					body:bodyMap.toString()
					headers:headersMap
				];
				info response;
			}
			loggermap.put("Response_Time",zoho.currenttime);
			loggermap.put("API","PAN Aadhar Link - New API");
			loggermap.put("Name","PAN Aadhar Link - New API");
			loggermap.put("Loan_Application_ID",loan_id.toString());
			loggermap.put("Applicant_PAN",pan_number);
			loggermap.put("Applicant_ID",loan_id.toString());
			loggermap.put("Response",response);
			info zoho.crm.createRecord("Logger",loggermap);
			try 
			{
				if(response.get("result").get("linked") && response.get("statusCode") == "101")
				{
					update.put("Is_Aadhar_Linked","Yes");
				}
				else
				{
					update.put("Is_Aadhar_Linked","No");
					exclude_states = {"Assam","Meghalaya","Jammu and Kashmir"};
					if(!exclude_states.contains(state))
					{
						rejection_type = "Pan Aadhar Not Linked";
						rejection_message = "PAN and Aadhar are not linked for applicant, hence case cannot be proceeded. Once Pan & Aadhar is linked, then kindly conduct reject re-look for the case with the help of branch team";
						update.put("Reject_Code","REJINVALIDPANAADHAR");
						update.put("Rejected_1",true);
						info rejection_message;
					}
				}
				info "Prathi New function" + update;
			}
			catch (e)
			{
				info e;
			}
		}
	}
	// 			Sivaranjani replaced here
	info zoho.crm.updateRecord("Contacts",id,update);
}
// CTLZ-67302-Changes
// }
// else
// {
// 	response = Map();
// 	response.put("message","Please upload PAN Image to proceed");
// }
// CTLZ-67302-Changes - Ends
if(pan_condition != "failed")
{
	return "PAN verification successful! Details have been verified.";
}
return response;
}
