string button.upload_pan(String id)
{
//Pannn--
epochSeconds = (zoho.currenttime.toLong() / 1000).toLong();
info epochSeconds;
rejection_type = "";
rejection_message = "";
failure_flag = false;
pan_auth = false;
state = "";
bfsi_bridge_domain = zoho.crm.getOrgVariable("BFSIBridgeDomain");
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
	loantype = loanapp.get("Loan_Product_Type");
	constitution = loanapp.get("Constitution_Type");
	//added by Rajeswari S Test -39630 -start
	pincode = loanapp.get("Pincode");
	info pincode;
	info loanapp;
	//start
	branch = loanapp.get("Source_Branch").toUpperCase();
	query = "select id,State from Pincode_Master where (Pincode1='" + pincode.get("name") + "'and Branch_Name_Value='" + branch + "') order by Created_Time desc limit 0,1";
	info query;
	queryMap = Map();
	queryMap.put("select_query",query);
	branch_resp = invokeurl
	[
		url :"https://www.zohoapis.in/crm/v8/coql"
		type :POST
		parameters:queryMap.toString()
		connection:"zohocrmall"
	];
	info branch_resp;
	if(!isNull(branch_resp))
	{
		state = branch_resp.get("data").get(0).get("State").toUpperCase();
	}
	//end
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
	// 	Sivaranjani ended for DPDP
	// CTLZ - 67302 - Changes. - Starts
	//if(fileid != "" && fileid != null)
	//{
	// CTLZ - 67302 - Changes. - Ends
	// CTLZ - 67302 - Changes. - Starts
	/*
		info "Network Log - CRM Files API Start " + zoho.currenttime;
		response1 = invokeurl
		[
			url :"https://www.zohoapis.in/crm/v2/files?id=" + fileid.getJSON("file_Id")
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
		loggermap.put("Deluge_Function_Name","PAN Verification : Button");
		loggermap.put("Applicant_PAN",pan_number);
		loggermap.put("Loan_Application_ID",id);
		if(response_front.get("data").get("execution_status") == "executed")
		{
			info "2 > line 78 > " + response_front.get("data").get("execution_path").get(0).get("response").get("response_body");
			ocr = response_front.get("data").get("execution_path").get(0).get("response").get("response_body").get("result").get("documents").get(0);
			loggermap.put("OCR_Response",ocr);
			loggermap.put("API_Call_Status","Success");
			loggermap.put("Time_Taken",(response_front.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
			try 
			{
				loggermap.put("Status_Code",response_front.get("data").get("execution_path").get(0).get("response").get("status").toString());
				loggermap.put("Status_Message","Success");
			}
			catch (e)
			{
				info e;
			}
		}
		else
		{
			loggermap.put("API_Call_Status","Failed");
			////Status code Update API Logger CR
			try 
			{
				resonse = "";
				status = "";
				response = response_front;
				if(response.get("data") != null)
				{
					data = "data";
				}
				else if(response.get("execute") != null)
				{
					data = "execute";
				}
				if(ifnull(response.get(data).get("result"),"").toString() != "" && response.get(data).get("result").size() > 0)
				{
					resonse = response.get(data).get("result").toString();
				}
				else if(response.get(data).get("execution_path") != null && response.get(data).get("execution_path").size() > 0)
				{
					response_path = response.get(data).get("execution_path").get(0).get("response");
					resonse = ifnull(response_path.get("response_body"),"");
					status = response_path.get("status").toString();
				}
				else
				{
					resonse = "";
					resonse = response.get(data);
				}
				if(resonse != "" || status != null && status != "")
				{
					response_result = standalone.Logger_Status_code(resonse,status);
					info response_result;
					if(response_result.get("execution") == "success")
					{
						loggermap.put("Status_Code",response_result.get("error_code").toString());
						loggermap.put("Status_Message",response_result.get("error_msg"));
					}
				}
			}
			catch (e)
			{
				info e;
			}
		}
		responsetFile = response_front.toFile("API Reponse.txt");
		responsetFile.setParamName("file");
		info "Network Log - CRM Files API Start " + zoho.currenttime;
		response_file = invokeurl
		[
			url :"https://www.zohoapis.in/crm/v3/files"
			type :POST
			files:responsetFile
			connection:"zohocrmall"
		];
		info "Network Log - CRM Files API End " + zoho.currenttime;
		fileid2 = response_file.get("data").get(0).get("details").get("id");
		info "3 > line 98 > " + fileid2;
		loggermap.put("API_Response_File",{{"file_id":fileid2}});
		info "Network Log - CRM Logger API Start " + zoho.currenttime;
		zoho.crm.createRecord("Logger",loggermap);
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
				return "Unable to fetch PAN details from uploaded image, Please upload a clear PAN image.";
			}
		}
		else
		{
			error_message = " an dependency. Please contact administrator.";
			try 
			{
				error_message = ifnull(response_front.get("data").get("result").get("error_message_ocr_plus")," an dependency. Please contact administrator.");
			}
			catch (e)
			{
			}
			info "OCR Failure error_message " + response_front;
			info "OCR Failure " + loggermap;
			return "OCR Failed due to " + error_message;
		}
		*/
	//PAN profile API
	// 	Sivaranjani added for DPDP - (Below mentioned line alone added)
	if(proceed)
	{
		update = Map();
		update.put("Loan_ID",id.toString());
		invalidate_panocr = zoho.crm.getOrgVariable("INVALIDATE_PANOCR");
		/*if(pan_number == invalidate_panocr)
	{
		flag = true;
	}*/
		flag = true;
		if(!flag)
		{
			return "Pan number is not matching with pan image. Upload the correct/clear pan number to proceed";
		}
		else
		{
			pan_auth = false;
			pan_detail = zoho.crm.getOrgVariable("PAN_API_Name");
			info "6 > line 140 > " + "verified";
			update.put("$state","save");
			update.put("PAN_Verified1","Yes");
			//PAN
			// Sivaranjani added for the Dob Mismatch
			dob = loanapp.get("Date_of_Birth");
			info dob;
			update.put("pan_linking_check","");
			//dob = "";
			if(!loantype.equalsIgnoreCase("Business Loan") && isNull(dob) || loantype.equalsIgnoreCase("Business Loan") && constitution.equalsIgnoreCase("Sole Proprietor") && isNull(dob) || loantype.equalsIgnoreCase("Business Loan") && !constitution.equalsIgnoreCase("Sole Proprietor"))
			{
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
				details.put("PANStatus","Y");
				//Sivaranjani ended
				// Sivaranjani changed the request parameter
				// 		details.put("pan_id",pan_number);
				details.put("pan",pan_number);
				if(loantype.equalsIgnoreCase("Business Loan"))
				{
					if(constitution.equalsIgnoreCase("Sole Proprietor"))
					{
						// Sivaranjani changed the request parameter for bfs changes
						// 						details.put("aadhaar_last_four",aadhar);
						details.put("aadhaarLastFour",aadhar);
					}
				}
				else
				{
					// Sivaranjani changed the request parameter for bfs changes
					// 					details.put("aadhaar_last_four",aadhar);
					details.put("aadhaarLastFour",aadhar);
				}
				info "8 > line 162 > " + details;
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
				info "Network Log - BFSI PAN Execute API Start " + zoho.currenttime;
				if(Pan_Profile_Signzy == "ON")
				{
					signzy_body = Map();
					signzy_header_data = Map();
					signzy_header_data.put("Authorization",standalone.get_api_token("signzy_pan_api"));
					signzy_header_data.put("x-client-unique-id","CSEL_");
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
					info pan_response;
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
				}
				info "Network Log - BFSI PAN Execute API End " + zoho.currenttime;
				info "9 > line 184 > " + pan_response;
				loggermap.put("Response_Time",zoho.currenttime);
				loggermap.put("API","PAN");
				loggermap.put("Name","PAN Profile API Response");
				loggermap.put("Deluge_Function_Name","PAN Verification : Button");
				loggermap.put("Loan_Application_ID",id);
				loggermap.put("Applicant_PAN",pan_number);
				loggermap.put("Response",pan_response);
				api_status = pan_response.get("data").get("execution_status");
				if(api_status != "failed")
				{
					loggermap.put("API_Call_Status","Success");
					loggermap.put("Time_Taken",(pan_response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
					try 
					{
						loggermap.put("Status_Code",pan_response.get("data").get("execution_path").get(0).get("response").get("status").toString());
						loggermap.put("Status_Message","Success");
					}
					catch (e)
					{
						info e;
					}
				}
				else
				{
					//flag
					failure_flag = true;
					loggermap.put("API_Call_Status","Failed");
					// 				error_message = pan_response.get("data").get("execution_path").get(0).get("response").get("response_body").get("error");
					// 				return_response.put("message","PAN API Failed due to " + error_message);
					update.put("PAN_Verified1","No");
					////Status code Update API Logger CR
					try 
					{
						resonse = "";
						status = "";
						response = pan_response;
						if(response.get("data") != null)
						{
							data = "data";
						}
						else if(response.get("execute") != null)
						{
							data = "execute";
						}
						if(ifnull(response.get(data).get("result"),"").toString() != "" && response.get(data).get("result").size() > 0)
						{
							resonse = response.get(data).get("result").toString();
						}
						else if(response.get(data).get("execution_path") != null && response.get(data).get("execution_path").size() > 0)
						{
							response_path = response.get(data).get("execution_path").get(0).get("response");
							resonse = ifnull(response_path.get("response_body"),"");
							status = response_path.get("status").toString();
						}
						else
						{
							resonse = "";
							resonse = response.get(data);
						}
						if(resonse != "" || status != null && status != "")
						{
							response_result = standalone.Logger_Status_code(resonse,status);
							info response_result;
							if(response_result.get("execution") == "success")
							{
								loggermap.put("Status_Code",response_result.get("error_code").toString());
								loggermap.put("Status_Message",response_result.get("error_msg"));
							}
						}
					}
					catch (e)
					{
						info e;
					}
				}
				info "Network Log - CRM Logger API start " + zoho.currenttime;
				zoho.crm.createRecord("Logger",loggermap);
				info "Network Log - CRM Logger API End " + zoho.currenttime;
				// 				if(return_response.size() > 0)
				// 				{
				// 					return return_response;
				// 				}
				if(api_status != "failed")
				{
					individual_flag = false;
					if(!loantype.equalsIgnoreCase("Business Loan"))
					{
						individual_flag = true;
					}
					else
					{
						if(constitution.equalsIgnoreCase("Sole Proprietor"))
						{
							individual_flag = true;
						}
					}
					//change for pan response body fetch
					pan_response = pan_response.get("data").get("execution_path").get(0).get("response").get("response_body").get("result");
					info "--->>><<<<" + pan_response;
					//change for pan response body fetch
					aadhar_match_flag = pan_response.get("aadhaarMatch");
					aadhaar_linked = pan_response.get("aadhaarLinked");
					// M Izzath Suhail Existing Chola Cust Change 1 start
					// 				update.put("Customer_Type","New Customer");
					// M Izzath Suhail Existing Chola Cust Change 1 end
					update.put("Account_Name",pan_response.get("name"));
					update.put("pan_linking_check","");
					update.put("Loan_Application_Name",pan_response.get("name"));
					update.put("Name1",pan_response.get("name"));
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
					if(individual_flag)
					{
						//update.put("Is_Aadhar_Linked",pan_response.get("aadhaarLinked"));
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
						//update.put("Lead_Middle_Name",pan_response.get("middleName"));
						//update.put("Lead_Last_Name",pan_response.get("lastName"));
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
						if(pan_response.get("firstName") == "" || pan_response.get("firstName") == null)
						{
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
								// 								}
							}
						}
						else
						{
							update.put("Lead_First_Name",pan_response.get("firstName"));
						}
						update.put("Account_Name",pan_response.get("name"));
						update.put("Loan_Application_Name",pan_response.get("name"));
						update.put("Name1",pan_response.get("name"));
						// M Izzath Suhail Existing Chola Cust Change 2 start
						// 					update.put("Customer_Type","New Customer");
						// M Izzath Suhail Existing Chola Cust Change 2 end
						if(pan_response.get("gender") == 'male')
						{
							update.put("Gender","Male");
						}
						else if(pan_response.get("gender") == 'female')
						{
							update.put("Gender","Female");
						}
						else if(pan_response.get("gender") == 'others')
						{
							update.put("Gender","Others");
						}
						// 						dob1 = pan_response.get("dob");
						// 						dd = dob1.subString(8,10);
						// 						mm = dob1.subString(5,7);
						// 						yy = dob1.subString(0,4);
						// 						dob1 = yy + '-' + mm + '-' + dd;
						// 						agecheck = dd + '-' + mm + '-' + yy;
						// 						try 
						// 						{
						// 							agecheck = agecheck.toDate("dd-MM-yyyy");
						// 						}
						// 						catch (e)
						// 						{
						// 							info "catch at 362:" + e;
						// 						}
						// 						age = 0;
						// 						birthYear = agecheck.getYear();
						// 						info "13 > line 332 > " + birthYear;
						// 						currentYear = zoho.currentdate.getYear();
						// 						yearsDifference = currentYear - birthYear;
						// 						birthdayThisYear = agecheck.addYear(yearsDifference);
						// 						if(birthdayThisYear <= zoho.currentdate)
						// 						{
						// 							age = yearsDifference;
						// 						}
						// 						else
						// 						{
						// 							age = yearsDifference - 1;
						// 						}
						// 						info "14 > line 344 > " + age;
						// 						update.put("Date_of_Birth",dob1);
						// Jayadurgaa - START
						dob1 = pan_response.get("dob");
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
						// Jayadurgaa - END
						if(ifnull(aadhar_match_flag,true) == false)
						{
							rejection_type = "aadhar mismatch";
							rejection_message = "System Reject on Aadhar Mismatch of " + update.get("Account_Name") + " Applicant. Case cannot be proceeded. Kindly click on 'Okay' button to navigate Listing Page";
						}
						if(ifnull(aadhar_match_flag,true) == false)
						{
							rejection_type = "aadhar mismatch";
							rejection_message = "System Reject on Aadhar Mismatch of " + update.get("Account_Name") + " Applicant. Case cannot be proceeded. Kindly click on 'Okay' button to navigate Listing Page";
						}
						exclude_states = {"ASSAM","MEGHALAYA","JAMMU AND KASHMIR"};
						info state;
						if(!exclude_states.contains(state) && ifnull(aadhaar_linked,false) == false)
						{
							rejection_type = "Pan Aadhar Not Linked";
							rejection_message = "PAN and Aadhar are not linked for applicant, hence case cannot be proceeded. Once Pan & Aadhar is linked, then kindly conduct reject re-look for the case with the help of branch team";
							update.put("Reject_Code","REJINVALIDPANAADHAR");
							update.put("Rejected_1",true);
							info rejection_message;
						}
					}
					else
					{
						update.put("Entity_Name",pan_response.get("name"));
					}
				}
				if(failure_flag)
				{
					info "PAN Authentication api";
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
					info "19 > line 395 > " + pan_response;
					loggermap.put("Response_Time",zoho.currenttime);
					loggermap.put("API","PAN Authentication");
					loggermap.put("Name","PAN Authentication API Response");
					loggermap.put("Deluge_Function_Name","PAN Verification : Button");
					loggermap.put("Loan_Application_ID",id);
					loggermap.put("Applicant_PAN",pan_number);
					loggermap.put("Response",pan_response);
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
						loggermap.put("Time_Taken",(pan_response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
						try 
						{
							loggermap.put("Status_Code",pan_response.get("data").get("execution_path").get(0).get("response").get("status").toString());
							loggermap.put("Status_Message","Success");
						}
						catch (e)
						{
							info e;
						}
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
						// 						loggermap.put("API_Call_Status","Failed");
						error_message = pan_response.get("data").get("execution_path").get(0).get("response").get("response_body").get("error");
						error_code = pan_response.get("data").get("execution_path").get(0).get("response").get("status");
						return_response.put("message","PAN API Failed");
						if(error_message != null)
						{
							return_response.put("message","PAN API Failed due to " + error_message);
						}
						else if(error_code != null)
						{
							return_response.put("message","PAN API Failed due to status : " + error_code);
						}
						////Status code Update API Logger CR
						try 
						{
							resonse = "";
							status = "";
							response = pan_response;
							if(response.get("data") != null)
							{
								data = "data";
							}
							else if(response.get("execute") != null)
							{
								data = "execute";
							}
							if(ifnull(response.get(data).get("result"),"").toString() != "" && response.get(data).get("result").size() > 0)
							{
								resonse = response.get(data).get("result").toString();
							}
							else if(response.get(data).get("execution_path") != null && response.get(data).get("execution_path").size() > 0)
							{
								response_path = response.get(data).get("execution_path").get(0).get("response");
								resonse = ifnull(response_path.get("response_body"),"");
								status = response_path.get("status").toString();
							}
							else
							{
								resonse = "";
								resonse = response.get(data);
							}
							if(resonse != "" || status != null && status != "")
							{
								response_result = standalone.Logger_Status_code(resonse,status);
								info response_result;
								if(response_result.get("execution") == "success")
								{
									loggermap.put("Status_Code",response_result.get("error_code").toString());
									loggermap.put("Status_Message",response_result.get("error_msg"));
								}
							}
						}
						catch (e)
						{
							info e;
						}
					}
					info "Network Log - CRM Logger API Start " + zoho.currenttime;
					zoho.crm.createRecord("Logger",loggermap);
					info "Network Log - CRM Logger API End " + zoho.currenttime;
					if(return_response.size() > 0)
					{
						return return_response;
					}
					if(pan_response.get("data").get("execution_status") != "failed")
					{
						// 					update.put("Is_Aadhar_Linked1","No");
						update.put("Pan_authentication",true);
						info "21 > line 422 > " + "pan auth";
						individual_flag = false;
						if(!loantype.equalsIgnoreCase("Business Loan"))
						{
							individual_flag = true;
						}
						else
						{
							if(constitution.equalsIgnoreCase("Sole Proprietor"))
							{
								individual_flag = true;
							}
						}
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
				//added by prathiba
				try 
				{
					info "Prathi code executing";
					rejectrelookflag = loanapp.get("Reject_Relook");
					Rejected_1 = loanapp.get("Rejected_1");
					get_api_domain_wso2 = zoho.crm.getOrgVariable("Local_Cloud_WSO2");
					capig_token = standalone.get_api_token(get_api_domain_wso2);
					if(rejectrelookflag || failure_flag || Rejected_1)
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
						info response;
						accesskey = response.get("result").get("accessKey");
						headersMap = Map();
						headersMap.put("Authorization",capig_token);
						headersMap.put("Content-Type","application/json");
						clientDataMap = Map();
						clientDataMap.put("caseId","123456789");
						if(Pan_Profile_Signzy == "ON")
						{
							info "Pan_Profile_Signzy";
							signzy_body = Map();
							signzy_header_data = Map();
							signzy_header_data.put("Authorization",standalone.get_api_token("signzy_pan_api"));
							signzy_header_data.put("x-client-unique-id","CSEL_");
							signzy_header_data.put("overrideinternaldata",true);
							info standalone.get_api_token("signzy_pan_api");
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
							pan_response = ifnull(standalone.aadhar_link_response_mapper(pan_response,aadhar),{}).toMap();
							response = pan_response;
						}
						else
						{
							bodyMap = Map();
							bodyMap.put("pan",pan_number);
							bodyMap.put("aadhaarNo",ifnull(loanapp.get("Full_Aadhar_Number"),""));
							bodyMap.put("consent","Y");
							bodyMap.put("accessKey",accesskey);
							bodyMap.put("clientData",clientDataMap);
							info bodyMap;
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
						loggermap.put("Loan_Application_ID",id.toString());
						loggermap.put("Applicant_PAN",pan_number);
						loggermap.put("Applicant_ID",id.toString());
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
								Pan_Aadhar_Linked = update.get("Is_Aadhar_Linked");
								exclude_states = {"ASSAM","MEGHALAYA","JAMMU AND KASHMIR"};
								if(!exclude_states.contains(state) && Pan_Aadhar_Linked == false)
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
				catch (err)
				{
					info err;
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
				loggermap_gst.put("Deluge_Function_Name","PAN Verification : Button");
				loggermap_gst.put("Loan_Application_ID",id);
				loggermap_gst.put("Applicant_PAN",pan_number);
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
					try 
					{
						loggermap_gst.put("Status_Code",response_gst.get("data").get("execution_path").get(0).get("response").get("status").toString());
						loggermap_gst.put("Status_Message","Success");
					}
					catch (e)
					{
						info e;
					}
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
					////Status code Update API Logger CR
					try 
					{
						resonse = "";
						status = "";
						response = response_gst;
						if(response.get("data") != null)
						{
							data = "data";
						}
						else if(response.get("execute") != null)
						{
							data = "execute";
						}
						if(ifnull(response.get(data).get("result"),"").toString() != "" && response.get(data).get("result").size() > 0)
						{
							resonse = response.get(data).get("result").toString();
						}
						else if(response.get(data).get("execution_path") != null && response.get(data).get("execution_path").size() > 0)
						{
							response_path = response.get(data).get("execution_path").get(0).get("response");
							resonse = ifnull(response_path.get("response_body"),"");
							status = response_path.get("status").toString();
						}
						else
						{
							resonse = "";
							resonse = response.get(data);
						}
						if(resonse != "" || status != null && status != "")
						{
							response_result = standalone.Logger_Status_code(resonse,status);
							info response_result;
							if(response_result.get("execution") == "success")
							{
								loggermap_gst.put("Status_Code",response_result.get("error_code").toString());
								loggermap_gst.put("Status_Message",response_result.get("error_msg"));
							}
						}
					}
					catch (e)
					{
						info e;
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
			final_url = "https://www.zohoapis.in/crm/v7/functions/existing_cust_update/actions/execute?auth_type=oauth&pan=" + pan + "&id=" + id;
			// 	url :"https://www.zohoapis.in/crm/v8/functions/reject_record_create2/actions/execute?auth_type=oauth&loan_id=" + id + "&type_of_rejection=" + rejection_type + "&rules=" + rejection_codes_string.toString()
			resp = invokeurl
			[
				url :final_url
				type :POST
				connection:"zohocrmall"
			];
			info "respec12";
			info resp;
			// M Izzath Suhail Existing Chola Cust Change 3 end
			// 			bfsi_bridge_domain = zoho.crm.getOrgVariable("BFSIBridgeDomain");
			// 			panmp = Map();
			// 			panmp.put("pan",pan);
			// 			pdetails = Map();
			// 			pdetails.put("details",panmp);
			// 			data = Map();
			// 			data.put("data",pdetails);
			// 			data.put("include",{"execution_path"});
			// 			resp_pos_pan_search = Map();
			// 			loggermap = Map();
			// 			loggermap.put("Request_Time",zoho.currenttime);
			// 			info "Network Log -  BFSI pos pan API start " + zoho.currenttime;
			// 			resp_pos_pan_search = invokeurl
			// 			[
			// 				url :bfsi_bridge_domain + "/v1/features/CHOLA_INTERNAL/actions/pos_pan_search"
			// 				type :POST
			// 				parameters:data.toString()
			// 				connection:"bfsibridgeusingoauth"
			// 				content-type:"application/json"
			// 			];
			// 			info "Network Log -  BFSI pos pan API end " + zoho.currenttime;
			// 			loggermap.put("Response_Time",zoho.currenttime);
			// 			loggermap.put("API","pos_pan_search API");
			// 			loggermap.put("Name","PAN Existing Customer Check");
			// 			loggermap.put("Deluge_Function_Name","PAN Verification : Button");
			// 			loggermap.put("Loan_Application_ID",id);
			// 			loggermap.put("Applicant_PAN",pan);
			// 			if(resp_pos_pan_search.toString().len() < 31990)
			// 			{
			// 				loggermap.put("Response",resp_pos_pan_search.toString());
			// 			}
			// 			else
			// 			{
			// 				responsetFile = resp_pos_pan_search.toFile("API Reponse.txt");
			// 				responsetFile.setParamName("file");
			// 				info "Network Log -  CRM files API start " + zoho.currenttime;
			// 				response_file = invokeurl
			// 				[
			// 					url :"https://www.zohoapis.in/crm/v3/files"
			// 					type :POST
			// 					files:responsetFile
			// 					connection:"zohocrmall"
			// 				];
			// 				info "Network Log -  CRM files API end " + zoho.currenttime;
			// 				fileid2 = response_file.get("data").get(0).get("details").get("id");
			// 				info "3 > line 98 > " + fileid2;
			// 				loggermap.put("API_Response_File",{{"file_id":fileid2}});
			// 			}
			// 			// 			info "39 > line 570 > " + resp_pos_pan_search;
			// 			api_response = true;
			// 			if(resp_pos_pan_search.toString().len() > 0)
			// 			{
			// 				if(resp_pos_pan_search.containKey("code"))
			// 				{
			// 					if(ifnull(resp_pos_pan_search.getJSON("code"),"") != "FEATURE_NOT_CONFIGURED")
			// 					{
			// 						api_response = false;
			// 						loggermap.put("API_Call_Status","Failed");
			// 						loggermap.put("Error_message",ifnull(resp_pos_pan_search.getJSON("code"),""));
			// 					}
			// 					else
			// 					{
			// 						loggermap.put("API_Call_Status","Failed");
			// 						loggermap.put("Error_message","FEATURE_NOT_CONFIGURED");
			// 					}
			// 				}
			// 			}
			// 			else
			// 			{
			// 				api_response = false;
			// 				loggermap.put("API_Call_Status","Failed");
			// 				loggermap.put("Error_message","API response empty!");
			// 			}
			// 			if(api_response)
			// 			{
			// 				if(resp_pos_pan_search.get("data").get("execution_status") != "executed")
			// 				{
			// 					api_response = false;
			// 					loggermap.put("API_Call_Status","Failed");
			// 					loggermap.put("Error_message",ifnull(ifnull(ifnull(ifnull(ifnull(resp_pos_pan_search.getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),List()));
			// 				}
			// 			}
			// 			if(api_response)
			// 			{
			// 				loggermap.put("API_Call_Status","Success");
			// 				response_body = ifnull(ifnull(ifnull(ifnull(ifnull(resp_pos_pan_search.getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),List());
			// 				info "40 > line 582 > " + "Existing_Chola_Customer record count >> " + response_body.size();
			// 				sfl = List();
			// 				c = 0;
			// 				try 
			// 				{
			// 					for each  crec in response_body
			// 					{
			// 						// 						info "41 > line 589 > " + c;
			// 						// 						info "42 > line 590 > " + crec;
			// 						if(c < 75)
			// 						{
			// 							sfmp = Map();
			// 							sfmp.put("Single_Line_1",ifnull(crec.getJSON("AGREEMENTNO"),""));
			// 							sfmp.put("Type_Of_Loan1",ifnull(crec.getJSON("product_desc"),"").toString().replaceAll("[\\n\\r]",""));
			// 							// 							sfmp.put("Applicants_Type",ifnull(crec.getJSON("APPLICANT_TYPE"),""));
			// 							if(ifnull(crec.getJSON("pan_no"),"") == pan)
			// 							{
			// 								sfmp.put("Applicants_Type","Applicant");
			// 							}
			// 							else if(ifnull(crec.getJSON("COAPPLICANT_PAN_NO"),"") == pan)
			// 							{
			// 								sfmp.put("Applicants_Type","Co-applicant");
			// 							}
			// 							else if(ifnull(crec.getJSON("GUARANTOR_PAN_NO"),"") == pan)
			// 							{
			// 								sfmp.put("Applicants_Type","Guarantor");
			// 							}
			// 							sfmp.put("Applicant_Name",ifnull(crec.getJSON("CUSTOMERNAME"),""));
			// 							AGR_AUTH_DATE = ifnull(crec.getJSON("AGR_AUTH_DATE"),"");
			// 							sfmp.put("Loan_Start_Date",if(AGR_AUTH_DATE.toString().len() > 0,AGR_AUTH_DATE.toString("yyyy-MM-dd"),AGR_AUTH_DATE));
			// 							CLOSUREDATE = ifnull(crec.getJSON("CLOSUREDATE"),"");
			// 							sfmp.put("Loan_End_Date",if(CLOSUREDATE.toString().len() > 0,CLOSUREDATE.toString("yyyy-MM-dd"),CLOSUREDATE));
			// 							sfmp.put("Loan_Status1",if(ifnull(crec.getJSON("AGREEMENT_STATUS"),"") == "A","Active",if(ifnull(crec.getJSON("AGREEMENT_STATUS"),"") == "C","Closed","")));
			// 							sfmp.put("Sanction_Amount",ifnull(crec.getJSON("AMTFIN"),""));
			// 							sfmp.put("POS",ifnull(crec.getJSON("POS"),""));
			// 							sfmp.put("Tenure",ifnull(crec.getJSON("Tenure"),""));
			// 							sfmp.put("ROI",ifnull(crec.getJSON("ROI"),""));
			// 							sfmp.put("EMI",ifnull(crec.getJSON("EMI"),""));
			// 							sfl.add(sfmp);
			// 						}
			// 						else
			// 						{
			// 							break;
			// 						}
			// 						c = c + 1;
			// 					}
			// 					if(c > 0)
			// 					{
			// 						update.put("Customer_Type","Existing Chola Customer");
			// 					}
			// 					update.put("Existing_Chola_Customer",sfl);
			// 				}
			// 				catch (err)
			// 				{
			// 					info "45 > line 617 > " + err;
			// 				}
			// 			}
			// 			try 
			// 			{
			// 				if(loggermap.get("API_Call_Status") == "Success")
			// 				{
			// 					try 
			// 					{
			// 						loggermap.put("Status_Code",resp_pos_pan_search.get("data").get("execution_path").get(0).get("response").get("status").toString());
			// 						loggermap.put("Status_Message","Success");
			// 					}
			// 					catch (e)
			// 					{
			// 						info e;
			// 					}
			// 				}
			// 				else
			// 				{
			// 					////Status code Update API Logger CR
			// 					try 
			// 					{
			// 						resonse = "";
			// 						status = "";
			// 						response = resp_pos_pan_search;
			// 						if(response.get("data") != null)
			// 						{
			// 							data = "data";
			// 						}
			// 						else if(response.get("execute") != null)
			// 						{
			// 							data = "execute";
			// 						}
			// 						if(ifnull(response.get(data).get("result"),"").toString() != "" && response.get(data).get("result").size() > 0)
			// 						{
			// 							resonse = response.get(data).get("result").toString();
			// 						}
			// 						else if(response.get(data).get("execution_path") != null && response.get(data).get("execution_path").size() > 0)
			// 						{
			// 							response_path = response.get(data).get("execution_path").get(0).get("response");
			// 							resonse = ifnull(response_path.get("response_body"),"");
			// 							status = response_path.get("status").toString();
			// 						}
			// 						else
			// 						{
			// 							resonse = "";
			// 							resonse = response.get(data);
			// 						}
			// 						if(resonse != "" || status != null && status != "")
			// 						{
			// 							response_result = standalone.Logger_Status_code(resonse,status);
			// 							info response_result;
			// 							if(response_result.get("execution") == "success")
			// 							{
			// 								loggermap.put("Status_Code",response_result.get("error_code").toString());
			// 								loggermap.put("Status_Message",response_result.get("error_msg"));
			// 							}
			// 						}
			// 					}
			// 					catch (e)
			// 					{
			// 						info e;
			// 					}
			// 				}
			// 			}
			// 			catch (err)
			// 			{
			// 				info err;
			// 			}
			// 			info "Logger Create 4> " + zoho.crm.createRecord("Logger",loggermap);
			//ECD_Ends
			info "46 > line 621 > " + "update========" + update;
			// Sivaranjani added for the Hardstop
			if(isnull(dob))
			{
				pan_auth = false;
			}
			info pan_auth;
			// Sivaranjani ended
			info loanapp;
			if(!pan_auth)
			{
				if(loanapp.get("Loan_Product_Type") != "Personal Loan")
				{
					info "47 > line 624 > " + "age  -  " + age;
					age_limit_min = 0;
					age_limit_max = 0;
					// 							Age master CR
					try 
					{
						age_master_fetch_failed = true;
						age_master_req = Map();
						age_master_req.put("from","CF:PAN Verification");
						age_master_req.put("applicant_type","Applicant");
						age_master_req.put("loan_type",loantype);
						age_master_req.put("product_program",loanapp.getJSON("Product_Program"));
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
					info "52 > line 666 > " + age_limit_min;
					info "53 > line 667 > " + age_limit_max;
					return_message_age = "";
					age_error = "";
					// 					if(age_limit_min != "" && age_limit_max != "" && age != null && age.toNumber() != 0)
					if(!isNull(age_limit_min) && !isNull(age_limit_max) && age != null && age.toNumber() != 0)
					{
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
								if(rejection_type == "")
								{
									update.put("Age_validation",true);
									rejection_type = "age maximum";
									rejection_message = "System Reject on Maximum Age norms which is not met for Primary Applicant. Case cannot be proceeded.";
								}
							}
							else if(age_error == "minimum")
							{
								if(rejection_type == "")
								{
									update.put("Age_validation",true);
									rejection_type = "age minimum";
									rejection_message = "System Reject on Minimum Age norms which is not met for Primary Applicant. Case cannot be proceeded.";
								}
							}
						}
						else
						{
							update.put("Age_validation",true);
							info "55 > line 687 > " + zoho.crm.updateRecord("Accounts",id,update,{"trigger":{"workflow"}});
						}
					}
					else
					{
						update.put("Age_validation",true);
						info "56 > line 692 > " + zoho.crm.updateRecord("Accounts",id,update,{"trigger":{"workflow"}});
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
		}
		//user summary creation start
		try 
		{
			info "QDE_User_ID======" + loanapp.get("QDE_User_ID");
			info "branch=========" + branch;
			// 			hrmis = zoho.crm.searchRecords("HRMIS","(User_ID:equals:" + loanapp.get("QDE_User_ID") + ")");
			// 			info hrmis;
			// 			if(!hrmis.isEmpty())
			// 			{
			// 				for each  h in hrmis
			// 				{
			// 					if(h.get("Branches_new").get("name") == branch || h.get("Branches_new").get("name") == "All")
			// 					{
			// 						role = ifnull(ifnull(ifnull(hrmis,List()).get(0),Map()).getJSON("Roles"),"").toString();
			// 					}
			// 				}
			// 			}
			// 			else
			// 			{
			// 				role = "";
			// 			}
			// 			info role;
			// 			if(role.containsIgnoreCase("DSA") || role.containsIgnoreCase("DST"))
			// 			{
			resp = invokeurl
			[
				url :"https://www.zohoapis.in/crm/v8/functions/application_user/actions/execute?auth_type=oauth&id=" + id + "&action=QDE&user_id=" + loanapp.get("QDE_User_ID") + "&final_role=null&branch=" + branch
				type :POST
				connection:"zohocrmall"
			];
			// 			}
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
					url :"https://www.zohoapis.in/crm/v2/functions/reject_record_create2/actions/execute?auth_type=oauth&loan_id=" + id + "&type_of_rejection=" + rejection_type + "&rules=" + rejection_codes_string.toString() + "&app_stage_loan=QDE" + "&reject_comments=" + encodeUrl(rejection_message)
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
			response.put("acknowledgment",{"title":"","content":rejection_message,"onAccept":{"action_type":"invoke_url","properties":{"url":"https://crm.zoho.in/crm/org60018094468/tab/Accounts/custom-view/419602000029418109/list","open_in":"same window"}}});
			info response.toString();
			return response.toString();
		}
	}
	else
	{
		return "Consent Not found, kindly complete";
	}
	// CTLZ - 67302 - Changes. - Starts	
	//}
	// 	else
	// 	{
	// 		return "Please upload PAN Image to proceed";
	// 	}
	// CTLZ - 67302 - Changes. - Ends
}
catch (e)
{
	info e;
	info "PAN verification failed. An unexpected error occurred.";
	return "PAN verification failed. Please try again later." + e;
}
return "PAN Verification Successful!";
}

/////
string standalone.CSEL_PANPROFILE_RESPONSE_TRANS(Map res,String aadhar_last_digit)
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
	responce_body = {"api_name":"PAN_API","result":{"aadhaarLinked":ifnull(res.get("aadhaarLinked"),false),"aadhaarMatch":aadhaarMatch,"aadhaar_linked":ifnull(res.get("aadhaarLinked"),false),"aadhaar_match":aadhaarMatch,"aadhaarMatchInfo":"","address":oldAddr,"dob":dob,"emailId":null,"firstName":ifnull(res.get("firstName"),res.get("lastName")),"gender":ifnull(res.get("gender"),"").toLowerCase(),"isDirector":false,"isSalaried":null,"isSoleProp":false,"issueDate":null,"lastName":ifnull(res.get("lastName"),""),"middleName":ifnull(res.get("middleName"),""),"mobileNo":"","name":ifnull(res.get("name"),""),"pan":ifnull(res.get("number"),""),"profileMatch":List(),"status":if(isValid,"Active",ifnull(res.get("panStatus"),""))}};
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
