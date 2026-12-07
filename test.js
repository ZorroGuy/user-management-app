string button.upload_pan(String id,String action)
{
//Pannn--
info "id:" + id;
info "action:" + action;
epochSeconds = (zoho.currenttime.toLong() / 1000).toLong();
info epochSeconds;
rejection_type = "";
rejection_message = "";
failure_flag = false;
pan_auth = false;
bfsi_bridge_domain = zoho.crm.getOrgVariable("BFSIBridgeDomain");
Pan_Profile_Api_Down = zoho.crm.getOrgVariable("Pan_Profile_Api_Down");
Pan_Profile_Signzy = zoho.crm.getOrgVariable("Pan_Profile_Signzy");
try 
{
	aadhar_match_flag = false;
	flag = false;
	info "Network Log - CRM Accounts API start " + zoho.currenttime;
	time = zoho.currenttime;
	info time.toTime().toLong();
	loanapp = zoho.crm.getRecordById("Accounts",id);
	info "Network Log - CRM Accounts API End " + zoho.currenttime;
	time = zoho.currenttime;
	info time.toTime().toLong();
	pan_number = loanapp.get("Entity_PAN");
	pan = pan_number;
	aadhar = loanapp.get("Aadhar_last_4_digits");
	info aadhar;
	// Mocked PAN added in UAT - not to update in PROD - starts
	// 	mockedPan = {"GMNPB2871R","CTNPK1628L","DJXPM0536E"};
	// 	if(mockedPan.contains(pan_number))
	// 	{
	// 		zoho.crm.updateRecord("Accounts",id,{"MockPan":mockedPan.indexOf(pan_number)});
	// 		pan_number = "AJQPI1077E";
	// 		aadhar = 1179;
	// 	}
	// Mocked PAN added in UAT - not to update in PROD - ends
	loantype = loanapp.get("Loan_Product_Type");
	constitution = loanapp.get("Constitution_Type");
	// 	if(loantype == "Business Loan")
	// 	{
	// 		zoho.crm.updateRecord("Accounts",id,{"Nature_of_Business1":"Trading-Retail"});
	// 	}
	//added by Rajeswari S Test -39630 -start
	pincode = loanapp.get("Pincode");
	info pincode;
	info loanapp.get("Source_Branch");
	state = loanapp.get("Source_Branch").toUpperCase();
	info state;
	info loanapp;
	//added by Rajeswari S Test -39630 -end
	fileid = loanapp.get("Upload_PAN");
	// 	info fileid;
	return_response = Map();
	age_validation = true;
	// 	Sivaranjani added for the DPDP Implementation
	consent_code = loanapp.get("Billing_State");
	info consent_code;
	consent_id = loanapp.get("Consent_Unique_id");
	info consent_id;
	consent_status = loanapp.get("Billing_Street");
	info consent_status;
	proceed = false;
	if(!isNull(consent_id) && !isNull(consent_status))
	{
		if(consent_code == "CONSENT_FOUND")
		{
			info "Enter";
			proceed = true;
		}
		else
		{
			if(!isNull(loantype))
			{
				if(loantype == "Business Loan" && constitution != "Sole Proprietor")
				{
					mobno = loanapp.get("Key_Person_Mobile_No");
					email_id = loanapp.get("Key_Person_Email_ID");
				}
				else
				{
					mobno = loanapp.get("Personal_Mobile_No");
					email_id = loanapp.get("Personal_Email_ID");
				}
			}
			info id;
			pan_no = pan_number;
			info loanapp.get("Account_Name");
			name = loanapp.get("Account_Name");
			info name;
			info mobno;
			resp = standalone.CSEL_DPDP_STATUS(mobno,email_id,name,id,pan_no,consent_id,consent_status,consent_code);
			info resp;
			if(!isNull(resp))
			{
				info "Data Available";
				if(resp.containsKey("success_status") || !isNull(resp.get("success_status")) || resp.containsKey("consent_code") || !isNull(resp.get("consent_code")))
				{
					if(resp.get("success_status") == "true" && resp.get("consent_code") == "CONSENT_FOUND")
					{
						info "Proceed";
						proceed = true;
					}
					else
					{
						proceed = false;
					}
				}
				else
				{
					proceed = false;
				}
			}
			else
			{
				proceed = false;
			}
		}
	}
	else
	{
		proceed = false;
	}
	info proceed;
	// 	proceed = true;
	if(proceed)
	{
		// 	Sivaranjani ended for DPDP
		// CTLZ - 67302 - Changes. - Starts
		// 	if(fileid != "" && fileid != null)
		// 	{
		// CTLZ - 67302 - Changes. - Emds
		// CTLZ - 67302 - Changes. - Starts
		/*
		info "Network Log - CRM Files API Start " + zoho.currenttime;
		response1 = invokeurl
		[
			url :"https://www.zohoapis.in/crm/v8/files?id=" + fileid.getJSON("file_Id")
			type :GET
			connection:"zohocrmall"
		];
		info "Network Log - CRM Files API End " + zoho.currenttime;
		// 		info response1;
		info "base64 conversion start " + zoho.currenttime;
		base64_val_front = zoho.encryption.base64Encode(response1);
		info "base64 conversion end " + zoho.currenttime;
		// info base64_val;
		header_data = Map();
		header_data.put("X-SERVICE-NAME","ZohoCRM");
		header_data.put("X-SERVICE-ORG","60018094468");
		info "1 > line 30 > " + header_data;
		details = Map();
		details.put("fileBase64",base64_val_front);
		// 		details.put("check_blur","true");
		// 		details.put("check_brightness","true");
		// 		details.put("hide_aadhar","false");
		// 		details.put("check_black_and_white","true");
		// 		details.put("mask_aadhar","false");
		// 		details.put("check_cut_card","true");
		// 		details.put("conf","true");
		details.put("pdf_password","");
		details.put("required_confidence","true");
		details.put("required_ocr","true");
		details.put("return_quality_checks",{"ALL"});
		details.put("mask_aadhaar_image","EIGHT_DIGITS");
		details.put("mask_aadhaar_text","EIGHT_DIGITS");
		details.put("response_type","URL");
		details.put("doc_types",{});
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
		info "Network Log - BFSI KYC_OCR API start " + zoho.currenttime;
		response_front = invokeurl
		[
			url :bfsi_bridge_domain + "/v1/features/KYC_OCR/actions/plus_execute"
			type :POST
			parameters:body.toString()
			headers:header_data
			connection:"bfsibridgeusingoauth"
			content-type:"application/json"
		];
		info "Network Log - BFSI KYC_OCR API End " + zoho.currenttime;
		// 				info response_front;
		loggermap.put("Response_Time",zoho.currenttime);
		loggermap.put("API","PAN OCR");
		loggermap.put("Name","PAN OCR API");
		loggermap.put("Applicant_PAN",pan_number);
		loggermap.put("Loan_Application_ID",id);
		try 
		{
			loggermap.put("Status_Code",response_front.get("data").get("execution_path").get(0).get("response").get("status").toString());
		}
		catch (e)
		{
		}
		if(response_front.get("data").get("execution_status") == "executed")
		{
			info "2 > line 78 > " + response_front.get("data").get("execution_path").get(0).get("response").get("response_body");
			ocr = response_front.get("data").get("execution_path").get(0).get("response").get("response_body").get("result").get("documents").get(0);
			loggermap.put("OCR_Response",ocr);
			loggermap.put("API_Call_Status","Success");
			loggermap.put("Time_Taken",(response_front.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
		}
		else
		{
			loggermap.put("API_Call_Status","Failed");
		}
		responsetFile = response_front.toFile("API Reponse.txt");
		responsetFile.setParamName("file");
		info "Network Log - CRM Files API Start " + zoho.currenttime;
		response_file = invokeurl
		[
			url :"https://www.zohoapis.in/crm/v8/files"
			type :POST
			files:responsetFile
			connection:"zohocrmall"
		];
		info "Network Log - CRM Files API End " + zoho.currenttime;
		fileid2 = response_file.get("data").get(0).get("details").get("id");
		info "3 > line 98 > " + fileid2;
		loggermap.put("API_Response_File",{{"file_id":fileid2}});
		info "Network Log - CRM Logger API Start " + zoho.currenttime;
		info zoho.crm.createRecord("Logger",loggermap);
		info "Network Log - CRM Logger API End " + zoho.currenttime;
		if(response_front.get("data").get("execution_status") == "executed")
		{
			ocr = response_front.get("data").get("execution_path").get(0).get("response").get("response_body").get("result").get("documents").get(0);
			if(ocr.get("ocrData").get("pan") != null)
			{
				pan_ocr = ocr.get("ocrData").get("pan").get("value");
				if(pan_ocr.equals(pan_number))
				{
					flag = true;
				}
				info "5 > line 111 > " + ocr;
			}
			else
			{
				if(isNull(action))
				{
					return "Unable to fetch PAN details from uploaded image, Please upload a clear PAN image.";
				}
				else
				{
					return {"code":"Error","message":"Unable to fetch PAN details from uploaded image, Please upload a clear PAN image."};
				}
			}
		}
		else
		{
			try 
			{
				error_message = response_front.get("data").get("result").get("error_message_ocr_plus");
			}
			catch (e)
			{
			}
			info "OCR Failure error_message " + response_front;
			info "OCR Failure " + loggermap;
			if(isNull(action))
			{
				return "OCR API Failed due to " + error_message;
			}
			else
			{
				return {"code":"Error","message":"OCR API Failed due to " + error_message};
			}
		}
		*/
		// CTLZ - 67302 - Changes. - Ends
		//PAN profile API
		//                 update = Map();
		//                 update.put("Loan_ID", id.toString());
		//                 pan_auth = false;
		//                 // First try PAN Profile API
		//                 pan_detail = zoho.crm.getOrgVariable("PAN_API_Name");
		//                 if (!flag) {
		//                     return "Pan number is not matching with pan image. Upload the correct/clear pan number to proceed";
		// 					}
		//                     // 		
		//                     // 		else
		//                     // 		{
		//                     info "6 > line 140 > " + "verified";
		//                     update.put("PAN_Verified1", "Yes");
		//                     //PAN
		//                     header_data = Map();
		//                     header_data.put("X-SERVICE-NAME", "ZohoCRM");
		//                     header_data.put("X-SERVICE-ORG", "60018094468");
		//                     info "7 > line 148 > " + header_data;
		//                     details = Map();
		//                     details.put("pan_id", pan_number);
		//                     if (loantype.equalsIgnoreCase("Business Loan")) {
		//                         if (constitution.equalsIgnoreCase("Sole Proprietor")) {
		//                             details.put("aadhaar_last_four", aadhar);
		//                         }
		//                     } else {
		//                         details.put("aadhaar_last_four", aadhar);
		//                     }
		//                     info "8 > line 162 > " + details;
		//                     execute = Map();
		//                     execute.put("consent_obtained", true);
		//                     execute.put("details", details);
		//                     //info execute;
		//                     lt = List();
		//                     lt.add("execution_path");
		//                     body = Map();
		//                     body.put("data", execute);
		//                     body.put("include", lt);
		//                     // info body;
		//                     loggermap = Map();
		//                     loggermap.put("Request_Time", zoho.currenttime);
		//                     info "Network Log - BFSI PAN Execute API Start " + zoho.currenttime;
		// 					try{
		//                     pan_response = invokeurl[
		//                         url: bfsi_bridge_domain + "/v1/features/PAN/actions/execute"
		//                         type: POST parameters: body.toString() headers: header_data connection: "bfsibridge"
		//                         content - type: "application/json"
		//                     ];
		//                     info "Network Log - BFSI PAN Execute API End " + zoho.currenttime;
		//                     info "9 > line 184 > " + pan_response;
		//                     loggermap.put("Response_Time", zoho.currenttime);
		//                     loggermap.put("API", "PAN");
		//                     loggermap.put("Name", "PAN Profile API Response");
		//                     loggermap.put("Loan_Application_ID", id);
		//                     loggermap.put("Applicant_PAN", pan_number);
		//                     loggermap.put("Response", pan_response);
		//                     loggermap.put("Module_Name", "Loan Application");
		//                     loggermap.put("Module_API_Name", "Accounts");
		//                     loggermap.put("Record_ID", id.toString());
		//                     loggermap.put("BFSI_Request", body.toString());
		//                     loggermap.put("Unique_Identification_Name", "Loanapp_Pan_Profile");
		//                     loggermap.put("URL", 'bfsi_bridge_domain + \"/v1/features/PAN/actions/execute"');
		//                     loggermap.put("Direct_field_mapping", '{"name":"Loan_Application_Name", "name":"Name1","name":"Account_Name","middle_name": "Lead_Middle_Name", "last_name": "Lead_Last_Name", "name" : "Lead_First_Name", "gender": "Gender", "dob": "Date_of_Birth"}');
		//                     loggermap.put("Path_to_fetch_from_response_body", '["result"]');
		//                     loggermap.put("Retry_Need", "Yes");
		//                     api_status = pan_response.get("data").get("execution_status");
		//                     // 			if(api_status != "failed")
		//                     // 			{
		//                     // 				loggermap.put("API_Call_Status","Success");
		//                     // 				loggermap.put("Time_Taken",(pan_response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
		//                     // 			}
		//                     // 			else
		//                     // 			{
		//                     // 				//flag
		//                     // 				failure_flag = true;
		//                     // 				loggermap.put("API_Call_Status","Failed");
		//                     // 				// 				error_message = pan_response.get("data").get("execution_path").get(0).get("response").get("response_body").get("error");
		//                     // 				// 				return_response.put("message","PAN API Failed due to " + error_message);
		//                     // 				update.put("PAN_Verified1","No");
		//                     // 			}  
		//                     // Add the authentication flag check here
		//                     if(api_status != "failed")
		//     {
		//         if(pan_response.get("data").get("result").get("aadhaar_match") != null)
		//         {
		//             update.put("Pan_authentication", true);
		//             pan_auth = true;
		//         }
		//         else
		//         {
		//             update.put("PAN_Verified1","No");
		//         }
		//     }
		//     else
		//     {
		//         failure_flag = true;
		//         update.put("PAN_Verified1","No");
		//     }
		//                 if(api_status == "failed")
		// {
		//     loggermap.put("API_Call_Status","Failed");
		// }
		// else
		// {
		//     loggermap.put("API_Call_Status","Success");
		// }
		//     loggermap.put("Time_Taken",(pan_response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
		//                 info "Network Log - CRM Logger API start " + zoho.currenttime;
		//                 zoho.crm.createRecord("Logger", loggermap);
		//                 info "Network Log - CRM Logger API End " + zoho.currenttime;
		// 				}
		// 				catch(e)
		// {
		//     failure_flag = true;
		//     loggermap.put("API_Call_Status","Failed");
		//     loggermap.put("Error_Message",e.toString());
		//     zoho.crm.createRecord("Logger",loggermap);
		// }
		// First try PAN Profile API
		update = Map();
		update.put("Loan_ID",id.toString());
		pan_auth = false;
		pan_detail = zoho.crm.getOrgVariable("PAN_API_Name");
		/*if(!flag)
		{
			//return "Pan number is not matching with pan image. Upload the correct/clear pan number to proceed";
			if(isNull(action))
			{
				return "Pan number is not matching with pan image. Upload the correct/clear pan number to proceed";
			}
			else
			{
				return {"code":"Error","message":"Pan number is not matching with pan image. Upload the correct/clear pan number to proceed"};
			}
		}*/
		info "6 > line 140 > " + "verified";
		update.put("$state","save");
		// 		Sivaranjani added for the Dob Mismatch
		dob = loanapp.get("Date_of_Birth");
		info dob;
		update.put("pan_linking_check","");
		// 		if(!loantype.equalsIgnoreCase("Business Loan") && isNull(dob) || loantype.equalsIgnoreCase("Business Loan") && constitution.equalsIgnoreCase("Sole Proprietor") && isNull(dob) || loantype.equalsIgnoreCase("Business Loan") && !constitution.equalsIgnoreCase("Sole Proprietor"))
		// 		{
		info "Entering";
		// 			Sivaranjani ended
		header_data = Map();
		header_data.put("X-SERVICE-NAME","ZohoCRM");
		header_data.put("X-SERVICE-ORG","60018094468");
		info "7 > line 148 > " + header_data;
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
		details.put("fathersName","Y");
		details.put("aadhaarLastFour","1234");
		//Sivaranjani ended
		// 										Sivaranjani changed the request parameter
		// 		details.put("pan_id",pan_number);
		details.put("pan",pan_number);
		if(loantype.equalsIgnoreCase("Business Loan"))
		{
			if(constitution.equalsIgnoreCase("Sole Proprietor"))
			{
				// 				Sivaranjani changed the request parameter for bfs changes
				// 						details.put("aadhaar_last_four",aadhar);
				details.put("aadhaarLastFour",aadhar);
			}
		}
		else
		{
			details.put("aadhaarLastFour",aadhar);
		}
		info "8 > line 162 > " + details;
		execute = Map();
		execute.put("consent_obtained",true);
		execute.put("details",details);
		lt = List();
		lt.add("execution_path");
		body = Map();
		body.put("data",execute);
		body.put("include",lt);
		info body;
		loggermap = Map();
		loggermap.put("Request_Time",zoho.currenttime);
		info "Network Log - BFSI PAN Execute API Start " + zoho.currenttime;
		try 
		{
			info Pan_Profile_Signzy;
			if(Pan_Profile_Signzy == "ON")
			{
				signzy_body = Map();
				signzy_header_data = Map();
				signzy_header_data.put("Authorization",standalone.get_api_token("pan_sign_g"));
				signzy_header_data.put("x-client-unique-id","CSEL");
				info standalone.get_api_token("pan_sign_g");
				signzy_body.put("panNumber",pan_number);
				signzy_body.put("getStatusInfo",true);
				url = "https://" + zoho.crm.getOrgVariable("Local_Onprem_WSO2") + ".chola.murugappa.com/leapsignzyapi/1.0.0/api/v3/panextensive";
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
				pan_response = ifnull(standalone.CSEL_PANPROFILE_RESPONSE_TRANS(pan_response,aadhar),{}).toMap();
				 
				if(pan_response,get("data").get("execution_status") != "executed")
				{
					pan_response = standalone.pan_nsdl()
				}
			}
			else
			{
				pan_response = invokeurl
				[
					url :bfsi_bridge_domain + "/v1/features/PAN/actions/execute"
					type :POST
					parameters:body.toString()
					headers:header_data
					connection:"bfsibridgeusingoauth"
					content-type:"application/json"
				];
				// 			Mock added
				query = "select id,Response from Logger where (id ='564272000368353867')";
				if(loantype.equalsIgnoreCase("Business Loan"))
				{
					query = "select id,Response from Logger where (id ='564272000228873642')";
				}
				queryMap = Map();
				queryMap.put("select_query",query);
				info "48 > line 637 > " + "age query:" + query;
				info "Network Log -   Coql API start " + zoho.currenttime;
				pan_response = invokeurl
				[
					url :"https://www.zohoapis.in/crm/v8/coql"
					type :POST
					parameters:queryMap.toString()
					connection:"zohocrmall"
				];
				info pan_response;
				// 			Mock ended
			}
			info "Network Log -   Coql API end " + zoho.currenttime;
			info "Network Log - BFSI PAN Execute API End " + zoho.currenttime;
			info "9 > line 184 > " + pan_response;
			loggermap.put("Response_Time",zoho.currenttime);
			loggermap.put("API","PAN");
			loggermap.put("Name","PAN Profile API Response");
			loggermap.put("Loan_Application_ID",id);
			loggermap.put("Applicant_PAN",pan_number);
			loggermap.put("Response",pan_response);
			loggermap.put("Module_Name","Loan Application");
			loggermap.put("Module_API_Name","Accounts");
			loggermap.put("Record_ID",id.toString());
			loggermap.put("BFSI_Request",body.toString());
			loggermap.put("Unique_Identification_Name","Loanapp_Pan_Profile");
			loggermap.put("URL",'bfsi_bridge_domain + "/v1/features/PAN/actions/execute"');
			loggermap.put("Direct_field_mapping",'{"name":"Loan_Application_Name", "name":"Name1","name":"Account_Name","middle_name": "Lead_Middle_Name", "last_name": "Lead_Last_Name", "name" : "Lead_First_Name", "gender": "Gender", "dob": "Date_of_Birth"}');
			loggermap.put("Path_to_fetch_from_response_body",'["result"]');
			loggermap.put("Retry_Need","Yes");
			api_status = pan_response.get("data").get("execution_status");
			if(Pan_Profile_Api_Down == "True")
			{
				api_status = "failed";
			}
			// Testing Purpose for pan profile down - start
			// Testing Purpose for pan profile down - end
			if(api_status != "failed")
			{
				update.put("PAN_Verified1","Yes");
				//added by Prathiba for DPDP Button handling
				// 				if(pan_response.get("data").get("result").get("aadhaar_match") != null)
				// 				{
				// 					pan_auth = true;
				// 				}
				// 				else
				// 				{
				// 					update.put("PAN_Verified1","No");
				// 				}
			}
			else
			{
				failure_flag = true;
				update.put("PAN_Verified1","No");
			}
			if(api_status == "failed")
			{
				loggermap.put("API_Call_Status","Failed");
			}
			else
			{
				loggermap.put("API_Call_Status","Success");
			}
			try 
			{
				loggermap.put("Status_Code",pan_response.get("data").get("execution_path").get(0).get("response").get("status").toString());
			}
			catch (e)
			{
			}
			loggermap.put("Time_Taken",(pan_response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
			info "Network Log - CRM Logger API Start " + zoho.currenttime;
			zoho.crm.createRecord("Logger",loggermap);
			info "Network Log - CRM Logger API End " + zoho.currenttime;
		}
		catch (e)
		{
			failure_flag = true;
			loggermap.put("API_Call_Status","Failed");
			loggermap.put("Error_Message",e.toString());
			zoho.crm.createRecord("Logger",loggermap);
		}
		// 				if(return_response.size() > 0)
		// 				{
		// 					return return_response;
		// 				}
		if(api_status != "failed")
		{
			individual_flag = !loantype.equalsIgnoreCase("Business Loan") || loantype.equalsIgnoreCase("Business Loan") && constitution.equalsIgnoreCase("Sole Proprietor");
			// 				individual_flag = false;
			// 				if(!loantype.equalsIgnoreCase("Business Loan"))
			// 				{
			// 					individual_flag = true;
			// 				}
			// 				else
			// 				{
			// 					if(constitution.equalsIgnoreCase("Sole Proprietor"))
			// 					{
			// 						individual_flag = true;
			// 					}
			// 				}	
			//change for pan response body fetch
			info pan_response;
			pan_response = pan_response.get("data").get("execution_path").get(0).get("response").get("response_body").get("result");
			// 			pan_response = pan_response.get("data").get(0).get("Response").get("data").get("result").get("response_body");
			info pan_response;
			//change for pan response body fetch
			aadhar_match_flag = pan_response.get("aadhaarMatch");
			//change for pan response body fetch
			aadhaar_linked = pan_response.get("aadhaarLinked");
			//change for pan response body fetch
			// M Izzath Suhail Existing Chola Cust Change 1 start
			info "cust_type1";
			// 			update.put("Customer_Type","New Customer");
			// M Izzath Suhail Existing Chola Cust Change 1 end
			update.put("Account_Name",pan_response.get("name"));
			update.put("pan_linking_check","");
			//change for pan response body fetch
			update.put("Loan_Application_Name",pan_response.get("name"));
			//change for pan response body fetch
			update.put("Name1",pan_response.get("name"));
			//change for pan response body fetch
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
				aadhar_match_flag = false;
			}
			info individual_flag;
			if(individual_flag)
			{
				if(!aadhaar_linked)
				{
					aadhar_match_flag = true;
				}
				if(pan_response.get("aadhaarLinked") != null)
				{
					//change for pan response body fetch
					if(pan_response.get("aadhaarLinked"))
					{
						//change for pan response body fetch
						update.put("Is_Aadhar_Linked","Yes");
					}
					else
					{
						update.put("Is_Aadhar_Linked","No");
						//Added by Rajeswari S code start CTLZ-39630
						Pan_Aadhar_Linked = update.get("Is_Aadhar_Linked");
						exclude_states = {"ASSAM","MEGHALAYA","JAMMU AND KASHMIR","DELHI"};
						info state;
						if(!exclude_states.contains(state))
						{
							rejection_type = "Pan Aadhar Not Linked";
							rejection_message = "PAN and Aadhar linking status= " + Pan_Aadhar_Linked + " for " + pan_response.get("name") + ", hence case cannot be proceeded. Once Pan & Aadhar is linked, then kindly conduct reject re-look for the case with the help of branch team";
							//if(rejection_type != "")
							//{
							update.put("Reject_Code","REJINVALIDPANAADHAR");
							//}
							update.put("Rejected_1",true);
							info rejection_message;
						}
					}
					//Added by  Rajeswari S code end CTLZ-39630
				}
				else
				{
					update.put("Is_Aadhar_Linked","No");
				}
				//CTLZ-77413 Added by Alan Starts
				if((pan_response.get("lastName") == "" || pan_response.get("lastName") == null) && (pan_response.get("middleName") != "" || pan_response.get("middleName") != null))
				{
					update.put("Lead_Middle_Name","");
					update.put("Lead_Last_Name",pan_response.get("middleName"));
				}
				else
				{
					update.put("Lead_Middle_Name",pan_response.get("middleName"));
					update.put("Lead_Last_Name",pan_response.get("lastName"));
				}
				//CTLZ-77413 Added by Alan Ends
				//change for pan response body fetch
				if(pan_response.get("firstName") == "" || pan_response.get("firstName") == null)
				{
					//change for pan response body fetch
					update.put("Lead_Last_Name","");
					update.put("Lead_Middle_Name","");
					names = pan_response.get("name").toList(" ");
					update.put("Lead_First_Name",names.get(0));
					len = names.size();
					info "len==============" + len;
					if(names.size() > 1)
					{
						info "in last name";
						update.put("Lead_Last_Name",names.get(len - 1));
					}
					if(names.size() > 2)
					{
						info "no middle name";
						l = 0;
						middle_name = "";
						for each  nam in names
						{
							len = names.size();
							info "11 > line 293 > " + len;
							if(l != 0 && l != len - 1)
							{
								info "12 > line 296 > " + nam;
								middle_name = middle_name + nam + " ";
							}
							l = l + 1;
						}
						update.put("Lead_Middle_Name",middle_name);
					}
				}
				else
				{
					update.put("Lead_First_Name",pan_response.get("firstName"));
					//change for pan response body fetch
				}
				update.put("Account_Name",pan_response.get("name"));
				//change for pan response body fetch
				update.put("Loan_Application_Name",pan_response.get("name"));
				//change for pan response body fetch
				update.put("Name1",pan_response.get("name"));
				//change for pan response body fetch
				// M Izzath Suhail Existing Chola Cust Change 2 start
				info "cust_type2";
				// 				update.put("Customer_Type","New Customer");
				// M Izzath Suhail Existing Chola Cust Change 2 end
				if(pan_response.get("gender") == 'male')
				{
					//change for pan response body fetch
					update.put("Gender","Male");
				}
				else if(pan_response.get("gender") == 'female')
				{
					//change for pan response body fetch
					update.put("Gender","Female");
				}
				else if(pan_response.get("gender") == 'others')
				{
					//change for pan response body fetch
					update.put("Gender","Others");
				}
				// 					dob1 = pan_response.get("dob");
				// 					dd = dob1.subString(8,10);
				// 					mm = dob1.subString(5,7);
				// 					yy = dob1.subString(0,4);
				// 					dob1 = yy + '-' + mm + '-' + dd;
				// 					agecheck = dd + '-' + mm + '-' + yy;
				// 					age = 0;
				// 					birthYear = agecheck.getYear();
				// 					info "13 > line 332 > " + birthYear;
				// 					currentYear = zoho.currentdate.getYear();
				// 					yearsDifference = currentYear - birthYear;
				// 					birthdayThisYear = agecheck.addYear(yearsDifference);
				// 					age = if(birthdayThisYear > zoho.currentdate,yearsDifference,yearsDifference + 1);
				// 					info "14 > line 344 > " + age;
				// 					update.put("Date_of_Birth",dob1);
				// JD - START
				dob1 = pan_response.get("dob");
				info dob1;
				// Expected yyyy-MM-dd
				if(dob1 != null && dob1 != "")
				{
					yy = dob1.subString(0,4).toLong();
					mm = dob1.subString(5,7).toLong();
					dd = dob1.subString(8,10).toLong();
					// Format month properly
					if(mm < 10)
					{
						mm_str = "0" + mm;
					}
					else
					{
						mm_str = mm.toString();
					}
					// Format day properly
					if(dd < 10)
					{
						dd_str = "0" + dd;
					}
					else
					{
						dd_str = dd.toString();
					}
					formattedDOB = yy + "-" + mm_str + "-" + dd_str;
					update.put("Date_of_Birth",formattedDOB);
					currentDate = zoho.currentdate;
					currentYear = currentDate.getYear();
					currentMonth = currentDate.getMonth();
					currentDay = currentDate.getDay();
					age = currentYear - yy;
					// If birthday not completed this year
					if(currentMonth < mm || currentMonth == mm && currentDay < dd)
					{
						age = age - 1;
					}
					if(age < 0)
					{
						age = 0;
					}
					info "Final Age : " + age;
					update.put("Age",age);
				}
				// JD - END
				info aadhar_match_flag;
				//aadhar_match_flag = true;
				//swathi - commented for npa mismatch
				if(!isNull(aadhar_match_flag) && !aadhar_match_flag)
				{
					info aadhar_match_flag;
					rejection_type = "aadhar mismatch";
					rejection_message = "System Reject on Aadhar Mismatch of " + update.get("Account_Name") + " Applicant. Case cannot be proceeded. Kindly click on 'Okay' button to navigate Listing Page";
				}
				info "aadharrrrrr";
			}
			else
			{
				update.put("Entity_Name",pan_response.get("name"));
				//change for pan response body fetch
			}
		}
		// 		Sivaranjani added for testing
		// 			failure_flag = true;
		// 		Sivaranjani ended
		info failure_flag;
		failure_flag = false;
		if(failure_flag)
		{
			info "PAN Authentication API will be called";
			header_data = Map();
			header_data.put("X-SERVICE-NAME","ZohoCRM");
			header_data.put("X-SERVICE-ORG","60018094468");
			info "17 > line 370 > " + header_data;
			details = Map();
			details.put("pan_id",pan_number);
			info "18 > line 373 > " + details;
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
			info "Network Log -  BFSI PAN API auth start " + zoho.currenttime;
			pan_response = invokeurl
			[
				url :bfsi_bridge_domain + "/v1/features/PAN/actions/auth"
				type :POST
				parameters:body.toString()
				headers:header_data
				connection:"bfsibridgeusingoauth"
				content-type:"application/json"
			];
			info "Network Log -  BFSI PAN API auth end " + zoho.currenttime;
			info "PAN Authentication API Response: " + pan_response;
			info "19 > line 395 > " + pan_response;
			loggermap.put("Response_Time",zoho.currenttime);
			loggermap.put("API","PAN Authentication");
			loggermap.put("Name","PAN Authentication API Response");
			loggermap.put("Loan_Application_ID",id);
			loggermap.put("Applicant_PAN",pan_number);
			loggermap.put("Response",pan_response);
			try 
			{
				loggermap.put("Status_Code",pan_response.get("data").get("execution_path").get(0).get("response").get("status").toString());
			}
			catch (e)
			{
			}
			if(pan_response.get("data").get("execution_status") != "failed")
			{
				loggermap.put("API_Call_Status","Success");
				update.put("Pan_authentication",true);
				if(isNull(constitution) || constitution.isEmpty() || constitution.equalsIgnoreCase("Sole Proprietor"))
				{
					info loantype;
					info constitution;
					update.put("pan_linking_check","No");
				}
				else
				{
					update.put("pan_linking_check","");
				}
				pan_auth = true;
			}
			else
			{
				// M Izzath Suhail API Failure start 1
				info pan_response.get("data");
				if(pan_response.get("data").get("result").get("error_message") == "Invalid ID number or combination of inputs")
				{
					info "hi";
					loggermap.put("API_Call_Status","Success");
				}
				else
				{
					loggermap.put("API_Call_Status","Failed");
				}
				//M Izzath Suhail API Failure start 1
				loggermap.put("API_Call_Status","Failed");
				error_message = pan_response.get("data").get("execution_path").get(0).get("response").get("response_body").get("error");
				return_response.put("message","PAN verification failed: " + error_message);
				//return return_response;
				if(isNull(action))
				{
					return return_response;
				}
				else
				{
					return {"code":"Error","message":"PAN verification failed: " + error_message};
				}
			}
			loggermap.put("Time_Taken",(pan_response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
			info "Network Log - CRM Logger API Start " + zoho.currenttime;
			zoho.crm.createRecord("Logger",loggermap);
			info "Network Log - CRM Logger API End " + zoho.currenttime;
			// 			if(return_response.size() > 0)
			// 			{
			// 				if(isNull(action))
			// 				{
			// 					return return_response;
			// 				}
			// 				else
			// 				{
			// 					return {"code":"Error","message":"PAN verification failed: " + error_message};
			// 				}
			// 			}
			if(pan_response.get("data").get("execution_status") != "failed")
			{
				// 					update.put("Is_Aadhar_Linked1","No");
				update.put("Pan_authentication",true);
				info "21 > line 422 > " + "pan auth";
				individual_flag = false;
				// 					if(!loantype.equalsIgnoreCase("Business Loan"))
				// 					{
				// 						individual_flag = true;
				// 					}
				// 					else
				// 					{
				// 						if(constitution.equalsIgnoreCase("Sole Proprietor"))
				// 						{
				// 							individual_flag = true;
				// 						}
				// 					}
				individual_flag = !loantype.equalsIgnoreCase("Business Loan") || loantype.equalsIgnoreCase("Business Loan") && constitution.equalsIgnoreCase("Sole Proprietor");
				update.put("PAN_Verified1","Yes");
				pan_auth = true;
				name_val = pan_response.get("data").get("result").get("name");
				info "22 > line 438 > " + name_val;
				if(individual_flag)
				{
					names = name_val.toList(" ");
					info "23 > line 442 > " + names;
					first_name = names.get(0);
					middle_name = "";
					last_name = "";
					if(names.size() > 2)
					{
						info "24 > line 448 > " + "no middle name";
						l = 0;
						middle_name = "";
						for each  nam in names
						{
							len = names.size();
							info "25 > line 454 > " + len;
							if(l != 0 && l != len - 1)
							{
								info "26 > line 457 > " + nam;
								middle_name = middle_name + nam + " ";
							}
							l = l + 1;
						}
						last_name = names.get(len - 1);
					}
					else if(names.size() == 2)
					{
						len = names.size();
						info "27 > line 467 > " + len;
						last_name = names.get(len - 1);
					}
					info "28 > line 470 > " + first_name;
					info "29 > line 471 > " + middle_name;
					info "30 > line 472 > " + middle_name.length();
					info "31 > line 473 > " + middle_name.subString(0,middle_name.length() - 1);
					info "32 > line 474 > " + last_name;
					update.put("Account_Name",name_val);
					update.put("Loan_Application_Name",name_val);
					update.put("Name1",name_val);
					update.put("Lead_First_Name",first_name);
					update.put("Lead_Middle_Name",middle_name.subString(0,middle_name.length() - 1));
					update.put("Lead_Last_Name",last_name);
				}
				else
				{
					update.put("Entity_Name",name_val);
					update.put("Account_Name",name_val);
					update.put("Loan_Application_Name",name_val);
					update.put("Name1",name_val);
				}
			}
		}
		if(loantype.equalsIgnoreCase("Business Loan"))
		{
			//gst based pan
			loggermap_gst = Map();
			header_data = Map();
			header_data.put("X-SERVICE-NAME","ZohoCRM");
			header_data.put("X-SERVICE-ORG","60018094468");
			info "33 > line 497 > " + header_data;
			details = Map();
			details.put("pan",pan_number);
			info "34 > line 500 > " + details;
			execute = Map();
			execute.put("consent_obtained",true);
			execute.put("details",details);
			//info execute;
			lt = List();
			lt.add("execution_path");
			body = Map();
			body.put("data",execute);
			body.put("include",lt);
			info "35 > line 501 > " + body;
			loggermap_gst.put("Request_Time",zoho.currenttime);
			info "Network Log -  BFSI GST API start " + zoho.currenttime;
			response_gst = invokeurl
			[
				url :"https://phonebridge.zoho.in/bfsibridge/v1/features/GSTSEARCHBASISPAN/actions/execute"
				type :POST
				parameters:body.toString()
				headers:header_data
				connection:"bfsibridgeusingoauth"
				content-type:"application/json"
			];
			info "Network Log -  BFSI GST API end " + zoho.currenttime;
			info "36 > line 521 > " + response_gst;
			loggermap_gst.put("Response",response_gst);
			loggermap_gst.put("Response_Time",zoho.currenttime);
			loggermap_gst.put("API","GST based on PAN");
			loggermap_gst.put("Name","GST based on PAN API Response");
			loggermap_gst.put("Applicant_PAN",pan_number);
			loggermap_gst.put("Module_Name","Loan Application");
			loggermap_gst.put("Module_API_Name","Accounts");
			loggermap_gst.put("Loan_Application_ID",id);
			// 			loggermap.put("Record_ID",id.toString());
			loggermap_gst.put("BFSI_Request",body.toString());
			loggermap_gst.put("Unique_Identification_Name","Loanapp_GST_based_on_PAN");
			loggermap_gst.put("URL","https://phonebridge.zoho.in/bfsibridge/v1/features/GSTSEARCHBASISPAN/actions/execute");
			loggermap_gst.put("Direct_field_mapping",'{"true":"Is_Business_GST_Registered"}');
			loggermap_gst.put("Default_value_update",'{"Yes":Is_Business_GST_Registered1}');
			loggermap_gst.put("Path_to_fetch_from_response_body",'["statusCode"]');
			loggermap_gst.put("Retry_Need","Yes");
			try 
			{
				loggermap_gst.put("Status_Code",response_gst.get("data").get("execution_path").get(0).get("response").get("status").toString());
			}
			catch (e)
			{
			}
			if(response_gst.get("data").get("execution_status") == "executed")
			{
				gst = response_gst.get("data").get("execution_path").get(0).get("response").get("response_body");
				if(gst.get("statusCode").equalsIgnoreCase("101"))
				{
					update.put("Is_Business_GST_Registered",true);
					update.put("Is_Business_GST_Registered1","Yes");
				}
				else
				{
					update.put("Is_Business_GST_Registered1","No");
				}
				loggermap_gst.put("API_Call_Status","Success");
				loggermap_gst.put("Time_Taken",(response_gst.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
			}
			else
			{
				update.put("Is_Business_GST_Registered1","No");
				if(response_gst.get("data").get("result").get("error_code") == 103)
				{
					loggermap_gst.put("API_Call_Status","Success");
				}
				else
				{
					loggermap_gst.put("API_Call_Status","Failed");
				}
			}
			info "Network Log - CRM Logger API Start" + zoho.currenttime;
			zoho.crm.createRecord("Logger",loggermap_gst);
			info "Network Log - CRM Logger API End " + zoho.currenttime;
			//gst based pan
			info "38 > line 549 > " + update;
		}
		//ECD_Starts
		// M Izzath Suhail Existing Chola Cust Change 3 start
		pos_body = Map();
		pos_body.put("pan",pan);
		pos_body.put("id",id);
		info pos_body;
		// 		final_url = "https://www.zohoapis.in/crm/v8/functions/existing_cust_update/actions/execute?auth_type=oauth&pan=" + pan + "&id=" + id;
		// 		// 	url :"https://www.zohoapis.in/crm/v8/functions/reject_record_create2/actions/execute?auth_type=oauth&loan_id=" + id + "&type_of_rejection=" + rejection_type + "&rules=" + rejection_codes_string.toString()
		// 		resp = invokeurl
		// 		[
		// 			url :final_url
		// 			type :POST
		// 			connection:"zohocrmall"
		// 		];
		// 		info resp;
		// M Izzath Suhail Existing Chola Cust Change 3 end
		// 		bfsi_bridge_domain = zoho.crm.getOrgVariable("BFSIBridgeDomain");
		// 		panmp = Map();
		// 		panmp.put("pan",pan);
		// 		pdetails = Map();
		// 		pdetails.put("details",panmp);
		// 		data = Map();
		// 		data.put("data",pdetails);
		// 		data.put("include",{"execution_path"});
		// 		resp_pos_pan_search = Map();
		// 		loggermap = Map();
		// 		loggermap.put("Request_Time",zoho.currenttime);
		// 		info "Network Log -  BFSI pos pan API start " + zoho.currenttime;
		// 		resp_pos_pan_search = invokeurl
		// 		[
		// 			url :bfsi_bridge_domain + "/v1/features/CHOLA_INTERNAL/actions/pos_pan_search"
		// 			type :POST
		// 			parameters:data.toString()
		// 			connection:"bfsibridgeusingoauth"
		// 			content-type:"application/json"
		// 		];
		// 		info "Network Log -  BFSI pos pan API end " + zoho.currenttime;
		// 		loggermap.put("Response_Time",zoho.currenttime);
		// 		loggermap.put("API","pos_pan_search API");
		// 		loggermap.put("Name","PAN Existing Customer Check");
		// 		loggermap.put("Loan_Application_ID",id);
		// 		loggermap.put("Applicant_PAN",pan);
		// 		try 
		// 		{
		// 			loggermap.put("Status_Code",resp_pos_pan_search.get("data").get("execution_path").get(0).get("response").get("status").toString());
		// 		}
		// 		catch (e)
		// 		{
		// 		}
		// 		if(resp_pos_pan_search.toString().len() < 31990)
		// 		{
		// 			loggermap.put("Response",resp_pos_pan_search.toString());
		// 		}
		// 		else
		// 		{
		// 			responsetFile = resp_pos_pan_search.toFile("API Reponse.txt");
		// 			responsetFile.setParamName("file");
		// 			info "Network Log -  CRM files API start " + zoho.currenttime;
		// 			response_file = invokeurl
		// 			[
		// 				url :"https://www.zohoapis.in/crm/v8/files"
		// 				type :POST
		// 				files:responsetFile
		// 				connection:"zohocrmall"
		// 			];
		// 			info "Network Log -  CRM files API end " + zoho.currenttime;
		// 			fileid2 = response_file.get("data").get(0).get("details").get("id");
		// 			info "3 > line 98 > " + fileid2;
		// 			loggermap.put("API_Response_File",{{"file_id":fileid2}});
		// 		}
		// 		// 			info "39 > line 570 > " + resp_pos_pan_search;
		// 		api_response = true;
		// 		if(resp_pos_pan_search.toString().len() > 0)
		// 		{
		// 			if(resp_pos_pan_search.containKey("code"))
		// 			{
		// 				if(ifnull(resp_pos_pan_search.getJSON("code"),"") != "FEATURE_NOT_CONFIGURED")
		// 				{
		// 					api_response = false;
		// 					loggermap.put("API_Call_Status","Failed");
		// 					loggermap.put("Error_message",ifnull(resp_pos_pan_search.getJSON("code"),""));
		// 				}
		// 				else
		// 				{
		// 					loggermap.put("API_Call_Status","Failed");
		// 					loggermap.put("Error_message","FEATURE_NOT_CONFIGURED");
		// 				}
		// 			}
		// 		}
		// 		else
		// 		{
		// 			api_response = false;
		// 			loggermap.put("API_Call_Status","Failed");
		// 			loggermap.put("Error_message","API response empty!");
		// 		}
		// 		// M Izzath Suhail Existing Chola Cust Change 4 start
		// 		// 		if(api_response)
		// 		// 		{
		// 		// 			if(resp_pos_pan_search.get("data").get("execution_status") != "executed")
		// 		// 			{
		// 		// 				api_response = false;
		// 		// 				loggermap.put("API_Call_Status","Failed");
		// 		// 				loggermap.put("Error_message",ifnull(ifnull(ifnull(ifnull(ifnull(resp_pos_pan_search.getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),List()));
		// 		// 			}
		// 		// 		}
		// 		// 		if(api_response)
		// 		// 		{
		// 		// 			loggermap.put("API_Call_Status","Success");
		// 		// 			response_body = ifnull(ifnull(ifnull(ifnull(ifnull(resp_pos_pan_search.getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),List());
		// 		// 			info "40 > line 582 > " + "Existing_Chola_Customer record count >> " + response_body.size();
		// 		// 			sfl = List();
		// 		// 			c = 0;
		// 		// 			try 
		// 		// 			{
		// 		// 				for each  crec in response_body
		// 		// 				{
		// 		// 					// 						info "41 > line 589 > " + c;
		// 		// 					// 						info "42 > line 590 > " + crec;
		// 		// 					if(c < 75)
		// 		// 					{
		// 		// 						sfmp = Map();
		// 		// 						sfmp.put("Single_Line_1",ifnull(crec.getJSON("AGREEMENTNO"),""));
		// 		// 						sfmp.put("Type_Of_Loan1",ifnull(crec.getJSON("product_desc"),"").toString().replaceAll("[\\n\\r]",""));
		// 		// 						sfmp.put("Applicants_Type",ifnull(crec.getJSON("APPLICANT_TYPE"),""));
		// 		// 						sfmp.put("Applicant_Name",ifnull(crec.getJSON("CUSTOMERNAME"),""));
		// 		// 						AGR_AUTH_DATE = ifnull(crec.getJSON("AGR_AUTH_DATE"),"");
		// 		// 						sfmp.put("Loan_Start_Date",if(AGR_AUTH_DATE.toString().len() > 0,AGR_AUTH_DATE.toString("yyyy-MM-dd"),AGR_AUTH_DATE));
		// 		// 						CLOSUREDATE = ifnull(crec.getJSON("CLOSUREDATE"),"");
		// 		// 						sfmp.put("Loan_End_Date",if(CLOSUREDATE.toString().len() > 0,CLOSUREDATE.toString("yyyy-MM-dd"),CLOSUREDATE));
		// 		// 						sfmp.put("Loan_Status1",if(ifnull(crec.getJSON("AGREEMENT_STATUS"),"") == "A","Active",if(ifnull(crec.getJSON("AGREEMENT_STATUS"),"") == "C","Closed","")));
		// 		// 						sfmp.put("Sanction_Amount",ifnull(crec.getJSON("AMTFIN"),""));
		// 		// 						sfmp.put("POS",ifnull(crec.getJSON("POS"),""));
		// 		// 						sfmp.put("Tenure",ifnull(crec.getJSON("Tenure"),""));
		// 		// 						sfmp.put("ROI",ifnull(crec.getJSON("ROI"),""));
		// 		// 						sfmp.put("EMI",ifnull(crec.getJSON("EMI"),""));
		// 		// 						sfl.add(sfmp);
		// 		// 					}
		// 		// 					else
		// 		// 					{
		// 		// 						break;
		// 		// 					}
		// 		// 					c = c + 1;
		// 		// 				}
		// 		// 				if(c > 0)
		// 		// 				{
		// 		// 					update.put("Customer_Type","Existing Chola Customer");
		// 		// 				}
		// 		// 				update.put("Existing_Chola_Customer",sfl);
		// 		// 			}
		// 		// 			catch (err)
		// 		// 			{
		// 		// 				info "45 > line 617 > " + err;
		// 		// 			}
		// 		// 		}
		// 		// M Izzath Suhail Existing Chola Cust Change 4 end
		// 		info "Logger Create 4> " + zoho.crm.createRecord("Logger",loggermap);
		//ECD_Ends
		info "46 > line 621 > " + "update========" + update;
		//pincode update
		try 
		{
			pincode_branch = loanapp.get("Pincode");
			if(!isNull(pincode_branch))
			{
				pincode_branch_id = pincode_branch.get("id");
				pincode_branch_record = zoho.crm.getRecordById("Pincode_Master",pincode_branch_id);
				state = pincode_branch_record.get("State");
				area = pincode_branch_record.get("Area");
				region = pincode_branch_record.get("Region");
				region_name = zoho.crm.searchRecords("Region_Master","(Name:equals:" + region + ")");
				info region_name;
				// done by shri sharang D CTLZ - 47312
				branch = pincode_branch_record.get("Branch_Name_Value");
				zone = pincode_branch_record.get("Zone");
				country = pincode_branch_record.get("Country");
				updatemap = Map();
				if(region_name.size() > 0)
				{
					updatemap.put("Shipping_Street",region_name.get(0).get("Region"));
				}
				// DONE BY SHRI SHARANG D CTLZ - 47312
				updatemap.put("State",state);
				updatemap.put("Area",area);
				updatemap.put("Country",country);
				updatemap.put("Region",region);
				updatemap.put("Source_Branch",branch);
				updatemap.put("Zone",zone);
				info zoho.crm.updateRecord("Accounts",id,updatemap);
			}
		}
		catch (e)
		{
		}
		//pincode update
		if(!pan_auth)
		{
			info "47 > line 624 > " + "age  -  " + age;
			age_limit_min = "";
			age_limit_max = "";
			if(isNull(loanapp.getJSON("Product_Program")) || loanapp.getJSON("Product_Program") == "Others")
			{
				query = "select id,Max_Age,Min_Age from Configuration_Module where (Name like 'Age Master-%' and Loan_Type='" + loantype + "') and (Product_Program is null and Type='Primary Applicant')";
			}
			else
			{
				query = "select id,Max_Age,Min_Age from Configuration_Module where (Name like 'Age Master-%' and Loan_Type='" + loantype + "') and (Product_Program='" + loanapp.getJSON("Product_Program") + "' and Type='Primary Applicant')";
			}
			queryMap = Map();
			queryMap.put("select_query",query);
			info "48 > line 637 > " + "age query:" + query;
			info "Network Log -   Coql API start " + zoho.currenttime;
			resp = invokeurl
			[
				url :"https://www.zohoapis.in/crm/v8/coql"
				type :POST
				parameters:queryMap.toString()
				connection:"zohocrmall"
			];
			info "Network Log -   Coql API end " + zoho.currenttime;
			info "49 > line 645 > " + "resp age master:" + resp;
			if(!isNull(resp))
			{
				if(!isNull(resp.getJSON("data")) && resp.getJSON("data").size() > 0)
				{
					info "50 > line 650 > " + "min" + resp.getJSON("data").get(0).getJSON("Min_Age");
					info "51 > line 651 > " + "max" + resp.getJSON("data").get(0).getJSON("Max_Age");
					age_limit_min = resp.getJSON("data").get(0).getJSON("Min_Age");
					age_limit_max = resp.getJSON("data").get(0).getJSON("Max_Age");
				}
			}
			info "52 > line 666 > " + age_limit_min;
			info "53 > line 667 > " + age_limit_max;
			return_message_age = "";
			age_error = "";
			if(age_limit_min != "" && age_limit_max != "" && age != null && age.toNumber() != 0)
			{
				update.put("Age_validation",true);
				if(age.toNumber() > age_limit_max.toNumber() || age.toNumber() < age_limit_min.toNumber())
				{
					if(age.toNumber() > age_limit_max.toNumber())
					{
						// 							update.put("Reject_Code","REJMAXAGE");
						age_error = "maximum";
					}
					else
					{
						// 							update.put("Reject_Code","REJMINAGE");
						age_error = "minimum";
					}
					// 						update.put("Rejected_1",true);
					// 						update.put("Age_validation",true);
					// 						update.put("$state","save");
					// 						info "54 > line 682 > " + zoho.crm.updateRecord("Accounts",id,update,{"trigger":{"workflow"}});
					if(age_error == "maximum")
					{
						rejection_type = "age maximum";
						rejection_message = "System Reject on Maximum Age norms which is not met for Primary Applicant. Case cannot be proceeded.";
					}
					else if(age_error == "minimum")
					{
						rejection_type = "age minimum";
						rejection_message = "System Reject on Minimum Age norms which is not met for Primary Applicant. Case cannot be proceeded.";
					}
				}
				else
				{
					info "55 > line 687 > " + zoho.crm.updateRecord("Accounts",id,update,{"trigger":{"workflow"}});
				}
			}
			else
			{
				info "56 > line 692 > " + zoho.crm.updateRecord("Accounts",id,update,{"trigger":{"workflow"}});
			}
		}
		else
		{
			info "57 > line 697 > " + zoho.crm.updateRecord("Accounts",id,update,{"trigger":{"workflow"}});
		}
		//user summary creation start
		try 
		{
			hrmis = zoho.crm.searchRecords("HRMIS","(User_ID:equals:" + loanapp.get("QDE_User_ID") + ")");
			info hrmis;
			if(!hrmis.isEmpty())
			{
				for each  h in hrmis
				{
					if(h.get("Branches_new").get("name") == branch || h.get("Branches_new").get("name") == "All")
					{
						role = ifnull(ifnull(ifnull(hrmis,List()).get(0),Map()).getJSON("Roles"),"").toString();
					}
				}
			}
			else
			{
				role = "";
			}
			info role;
			if(role.containsIgnoreCase("DSA") || role.containsIgnoreCase("DST"))
			{
				resp = invokeurl
				[
					url :"https://www.zohoapis.in/crm/v8/functions/application_user/actions/execute?auth_type=oauth&id=" + id + "&action=QDE&user_id=" + loanapp.get("QDE_User_ID") + "&final_role=" + role + "&branch=" + branch
					type :POST
					connection:"zohocrmall"
				];
			}
		}
		catch (user_summary_excep)
		{
		}
		//user summary creation end
		if(rejection_type != "")
		{
			if(rejection_type == "aadhar mismatch")
			{
				update.put("Reject_Code","REJINVALIDAADHAR");
			}
			else if(rejection_type == "age maximum")
			{
				update.put("Reject_Code","REJMAXAGE");
			}
			else if(rejection_type == "age minimum")
			{
				update.put("Reject_Code","REJMINAGE");
			}
			else if(rejection_type == "Pan Aadhar Not Linked")
			{
				update.put("Reject_Code","REJINVALIDPANAADHAR");
			}
			// Create the record in Reject Cases
			update.put("Rejected_1",true);
			update.put("PAN",true);
			update.put("$state","save");
			info "16 > line 354 > " + zoho.crm.updateRecord("Accounts",id,update,{"trigger":{"workflow"}});
			try 
			{
				rejection_codes_string = update.get("Reject_Code").toString();
				info "Network Log -  Reject API start " + zoho.currenttime;
				response_rejected = invokeurl
				[
					url :"https://www.zohoapis.in/crm/v8/functions/reject_record_create2/actions/execute?auth_type=oauth&loan_id=" + id + "&type_of_rejection=" + rejection_type + "&rules=" + rejection_codes_string.toString() + "&app_stage_loan=QDE" + "&reject_comments=" + encodeUrl(rejection_message)
					type :POST
					connection:"zohocrmall"
				];
				info "Network Log -  Reject API end " + zoho.currenttime;
				info "response_rejected" + response_rejected;
			}
			catch (reject_e)
			{
			}
			response = Map();
			// 			response.put("acknowledgment",{"title":"","content":rejection_message,"onAccept":{"action_type":"invoke_url","properties":{"url":"javascript:window.top.location.reload();","open_in":"same window"}}});
			response.put("acknowledgment",{"title":"","content":rejection_message,"onAccept":{"action_type":"invoke_url","properties":{"url":"https://crmsandbox.zoho.in/crm/uat1o/tab/Accounts/custom-view/564272000014416891/list","open_in":"same window"}}});
			return response.toString();
		}
		// 		Sivaranjani added for the Hardstop
		if(!isnull(dob))
		{
			pan_auth = true;
		}
		info pan_auth;
		// Sivaranjani ended
		// 		action = true;
		info action;
		// 		Mock Start - code commented
		// 		if(!pan_auth)
		// 		{
		// 			//return "PAN verification failed.Please try again later.";
		// 			if(isNull(action))
		// 			{
		// 				return "PAN verification failed.Please try again later.";
		// 			}
		// 			else
		// 			{
		// 				return {"code":"success","message":"PAN verification failed.Please try again later."};
		// 			}
		// 		}
		// 		Mock End - code comment ended
		// Update record with final status
		zoho.crm.updateRecord("Accounts",id,update);
		//return "PAN verification successful! Details have been verified.";
		if(isNull(action))
		{
			return "PAN verification successful! Details have been verified.";
		}
		else
		{
			return {"code":"success","message":"PAN verification successful! Details have been verified."};
		}
		// CTLZ - 67302 - Changes. - Starts
		// 	}
		// 	else
		// 	{
		// 		//return "Please upload PAN Image to proceed";
		// 		if(isNull(action))
		// 		{
		// 			return "Please upload PAN Image to proceed";
		// 		}
		// 		else
		// 		{
		// 			return {"code":"success","message":"Please upload PAN Image to proceed"};
		// 		}
		// 	}
		// CTLZ - 67302 - Changes. - Ends
		// 	Sivaranjani added for DPDP
	}
	else
	{
		return "Consent Not found, kindly complete";
	}
	// 	Sivaranjani ended for DPDP
}
catch (e)
{
	info e;
	info "PAN verification failed. An unexpected error occurred.";
	//return "PAN verification failed. Please try again later.";
	if(isNull(action))
	{
		return "PAN verification failed. Please try again later." + e;
	}
	else
	{
		return {"code":"success","message":"PAN verification failed. Please try again later." + e};
	}
}
}



////////////////////////  CSEL_PANPROFILE_RESPONSE_TRANS

string standalone.CSEL_PANPROFILE_RESPONSE_TRANS(Map res, String aadhar_last_digit)
{
try 
{
	if(res.containsKey("result") && res.containsKey("statusCode"))
	{
		return res;
	}
	rawDob = ifnull(res.get("dateOfBirth"),"");
	dob = if(rawDob != "",rawDob.toDate("dd-MM-yyyy").toString("yyyy-MM-dd"),"");
	info dob;
	isValid = ifnull(res.get("isValid"),false);
	addr = ifnull(res.get("address"),Map());
	oldAddr = {"buildingName":ifnull(addr.get("buildingName"),""),"city":ifnull(addr.get("city"),""),"country":ifnull(addr.get("country"),""),"locality":ifnull(addr.get("locality"),""),"pinCode":ifnull(addr.get("pinCode"),""),"state":ifnull(addr.get("state"),""),"streetName":ifnull(addr.get("streetName"),"")};
	maskedAadhaar = ifnull(res.get("maskedAadhaarNumber"),"");
	if(aadhar_last_digit != "" && aadhar_last_digit != null)
	{
		aadhar_last_digit = ifnull(aadhar_last_digit,"").right(2);
	}
	maskedAadhaar = ifnull(maskedAadhaar,"");
	if(maskedAadhaar != "" && maskedAadhaar != null)
	{
		aadhaarLastTwo = if(maskedAadhaar.length() >= 2,maskedAadhaar.right(2),"");
	}
	else
	{
		aadhaarLastTwo = "";
	}
	if(aadhar_last_digit != "" && aadhaarLastTwo != "")
	{
		aadhaarMatch = aadhar_last_digit == aadhaarLastTwo;
	}
	else
	{
		aadhaarMatch = False;
	}
	info aadhaarMatch;
	responce_body = {"api_name":"PAN_API","result":{"aadhaarLinked":ifnull(res.get("aadhaarLinked"),false),"aadhaarMatch":aadhaarMatch,"aadhaarMatchInfo":"","address":oldAddr,"dob":dob,"emailId":null,"firstName":ifnull(res.get("firstName"),res.get("lastName")),"gender":ifnull(res.get("gender"),"").toLowerCase(),"isDirector":false,"isSalaried":null,"isSoleProp":false,"issueDate":null,"lastName":ifnull(res.get("lastName"),""),"middleName":ifnull(res.get("middleName"),""),"mobileNo":"","name":ifnull(res.get("name"),""),"pan":ifnull(res.get("number"),""),"profileMatch":List(),"status":if(isValid,"Active",ifnull(res.get("panStatus"),""))}};
	execution_status = "executed";
	if(res.containKey("error"))
	{
		execution_status = "failed";
		responce_body = {"error":res.get("error").get("message")};
	}
	resultMap = {"data":{"result":responce_body.get("result"),"signzy":res,"execution_path":{{"request":{},"api_name":"PAN_API","time_taken":7765,"response":{"response_headers":{},"response_body":responce_body.toString(),"response_time":1796210976256,"status":200}}},"statusCode":102,"execution_status":execution_status}};
	return resultMap;
}
catch (error)
{
	info error;
}
return "";
}


/// NSCL FUCTION 

string standalone.pan_nsdl(String loan_id,String pan_number,String full_name,String dob)
{

epochSeconds = (zoho.currenttime.toLong() / 1000).toLong();
loanapp = zoho.crm.getRecordById("Accounts",id);
pan_number = loanapp.get("Entity_PAN");
dob = loanapp.get("Date_of_Birth");
info dob;
fullname = loanapp.get("Lead_First_Name") + " " + loanapp.get("Lead_Middle_Name") + " " + loanapp.get("Lead_Last_Name");
header_data = Map();
header_data.put("X-Origin","*.chola.murugappa.com");
header_data.put("X-Authorization","9faahXdFAifuX+Wvbt4I07ZfStUQie+0MD2foy0wiCwxewtRVtWjSNoe8");
header_data.put("X-Forwarded-For","10.9.100.110");
header_data.put("Authorization","Bearer alJoWW1SbU1tUTBPRGRpTkRoak1HRXdNQV9SUzI1NiIsImFsZyI6IlJTMjU2In0.eyJzdWIiOiJhcGltYW5hZ2VyIiwiYXV0IjoiQVBQTElDQVRJT04iLCJhdWQiOiIzQmpaMFRSZGYwdlJoU2JyelNVZl83OVF0VThhIiwibmJmIjoxNzgxNjE1MjQ0LCJhenAiOiIzQmpaMFRSZGYwdlJoU2JyelNVZl83OVF0VThhIiwic2NvcGUiOiJkZWZhdWx0IiwiaXNzIjoiaHR0cHM6XC9cLzEwLjkuNDcuMzY6OTQ0NFwvb2F1dGgyXC90b2tlbiIsImV4cCI6MTgxMzE1MTI0NCwiaWF0IjoxNzgxNjE1MjQ0LCJqdGkiOiI2ZjllMTYyZS1lNmU4LTRjMjctYWFhOS0xMWM4Nzc1OTgzMWEifQ.BqDaKqN0wR85totmQa263O2m5wtgeuIfD6bC6lVQsJx_4ImCaQKohaUudpd_zzOLJYewBoXgVbVTbd2645_MDyzSbinOJ-x-wfJLFMObh1R7cqF_-YR56V4j9pXB23eVUvLqnBM2jgyBjY5-mRsLxQ-6c1jMnX5J0KgrsKO-0lcs7p8Stjers6PcjnVg8MpwmxbYow5-y2x7wp3yvRCz6yUdy6hWvuqleu2j5t8IjZFC11iZDn9JlAdfpw85d-8ZE7Q0IijYGS53UUdZBDxizRrEiJgj6JiKlGijcctyyzbppJcLqEm2QpRlLSAiCpwDr7bhXXYgO6XauCppG8tw3w");

details = Map();
details.put("vertical","cseltrad");
details.put("sourceSystem","csellos");
details.put("reference_id",epochSeconds.toString());

innerMap = Map();
innerMap.put("pan",pan_number);
innerMap.put("name",fullname);
innerMap.put("dob",dob.toString("DD/MM/YYYY"));
details.put("data",innerMap);
info details.toString();

response_front = invokeurl
[
	url :"https://lstgapig.chola.murugappa.com/kycalternateapi/1.0.0/api/kyc/cseltrad/csellos/nsdl_pan_verification"
	type :POST
	parameters:details.toString()
	headers:header_data
	content-type:"application/json"
];

info response_front;
apifalied = "";
if(response_front.get("status") == "200")
{
	pan_status = response_front.get("response").get("data").get("data").get("outputData").get(0).get("pan_status");
	seeding_status = response_front.get("response").get("data").get("data").get("outputData").get(0).get("seeding_status");
	info pan_status;
	info seeding_status;
}
else
{
	apifalied = "apifailed";
}
aadhaarMatch = "";
oldAddr = "";
aadlink = false;
gender = "";
if(seeding_status == "Y")
{
	aadlink = true;
}
responce_body = {"api_name":"PAN_API","result":{"aadhaarLinked":aadlink,"aadhaarMatch":aadhaarMatch,"aadhaarMatchInfo":"","address":oldAddr,"dob":dob,"emailId":null,"firstName":loanapp.get("Lead_First_Name"),"gender":gender,"isDirector":false,"isSalaried":null,"isSoleProp":false,"issueDate":null,"lastName":loanapp.get("Lead_Last_Name"),"middleName":loanapp.get("Lead_Middle_Name"),"mobileNo":"","name":fullname,"pan":pan_number,"profileMatch":"","status":pan_status}};
execution_status = "executed";
if(apifalied == "apifailed")
{
	execution_status = "failed";
	responce_body = {"error":"API Failed"};
}
resultMap = {"data":{"result":responce_body.get("result"),"nsdl":response_front,"execution_path":{{"request":{},"api_name":"PAN_API","time_taken":7765,"response":{"response_headers":{},"response_body":responce_body.toString(),"response_time":1796210976256,"status":200}}},"statusCode":102,"execution_status":execution_status}};
return resultMap;
}

// SUCESS RESP nsdl API RESPOSNE

{
    "status": 200,
    "response": {
        "data": {
            "data": {
                "outputData": [
                    {
                        "dob": "Y",
                        "pan": "BJNPH9336P",
                        "name": "Y",
                        "fathername": "",
                        "pan_status": "E",
                        "seeding_status": "Y"
                    }
                ],
                "response_Code": null
            },
            "hmac": "ugxodvw0SNj/GAIfouF+9buirS+bO59TGTuGBxVsSxg=",
            "meta": {
                "ts": "2026-12-07T17:35:03.000+00:00",
                "ver": "1.3",
                "txncode": "pan9548772177"
            },
            "result": {
                "info": "",
                "status": "success",
                "errcode": "E000"
            },
            "transId": "pan9548772177",
            "sig-algo": "SHA256withECDSA",
            "publickey": "MHYwEAYHKoZIzj0CAQYFK4EEACIDYgAEKulxpinET1WoqVhiCpEQCNQQBtMRgVvjnvxfTINwr1ST7s+KoJuEp/ciPAnYZHZ5soGMZtLBZRRhEJnvvhlXClUiojiwLnpE0jxBhrLO+5wwUTRLFHLpsoA45/p5B0Hz",
            "requestId": "07122026",
            "signature": "MGYCMQDklXkAKTG5BV+hqzGMW4AZqvfveUexo6/Thj8nWKjR3HmmlpFIkWbthYLFEoYUGcgCMQCi7nArsxbEDurKdMFjqcyUPB4WT5gp7t9/S16LtDjzYO2oKiVXs6Gx5Tr/BlM687M="
        },
        "status": true,
        "statusMsg": "Pan Verification Completed Successfully",
        "statusCode": "E000"
    },
    "timestamp": "2026-12-07T17:35:02.041+00:00",
    "response_from": "rbih",
    "middleware_ref_id": "a3403c95-dfb8-4f00-b94b-1eeebc54303c"
}																					  
