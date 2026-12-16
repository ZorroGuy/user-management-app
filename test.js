string button.penny_drop_api(String id,String userid,String loan_type)
{
dmp = Map();
dmp.put("From","Deluge Function");
dmp.put("Function Name","penny_drop_api");
dmp.put("Name","penny_drop_api");
try 
{
	post_sanction = zoho.crm.getRecordById("Post_Sanction",id);
	info post_sanction;
	limit = post_sanction.get("Retry_count");
	ifsc = post_sanction.get("IFSC_Code");
	info ifsc;
	// CTLZ-56107 -start
	bank_name = post_sanction.get("Bank_Name");
	info bank_name;
	query = "select Institution_ID,Restricted_bank from Institution_ID_Master where Name like '%" + bank_name + "%'";
	queryMap = Map();
	queryMap.put("select_query",query);
	resp = invokeurl
	[
		url :"https://www.zohoapis.in/crm/v8/coql"
		type :POST
		parameters:queryMap.toString()
		connection:"zohocrmall"
	];
	info resp;
	if(resp != "" && resp != null)
	{
		restricted_bank = resp.get("data").get(0).get("Restricted_bank");
		info restricted_bank;
		if(restricted_bank == true)
		{
			message1 = "Selected bank account is not supported for EMI repayment. Please provide an account from a commercial/scheduled bank.";
			return message1;
		}
	}
	// CTLZ-56107 -end
	applicant_name = post_sanction.get("Applicant_Entity_Name");
	loan_id = post_sanction.get("Loan_Application").get("id");
	no_banks = post_sanction.get("No_other_bank");
	app_no = post_sanction.get("Name");
	bank_account = post_sanction.get("Change_bank_account_number").get("name");
	info bank_account;
	bank_account_id = post_sanction.get("Change_bank_account_number").get("id");
	info bank_account_id;
	bank_account_details = zoho.crm.getRecordById("Employer_Search",bank_account_id);
	retry_count = ifnull(bank_account_details.get("Retry_count"),"0").toNumber();
	holder_name = post_sanction.get("Account_holder_name");
	// 	Sivaranjani added 
	penny_drop_acc = post_sanction.get("Penny_Drop_Account_Number");
	// 	ended
	header_data = Map();
	header_data.put("X-SERVICE-NAME","ZohoCRM");
	header_data.put("X-SERVICE-ORG","60023672997");
	info header_data;
	user_type = "";
	loan = zoho.crm.getRecordById("Accounts",loan_id);
	if(loan_type.equalsIgnoreCase("Business Loan"))
	{
		constitution = loan.get("Constitution_Type");
		if(constitution.equalsIgnoreCase("Sole Proprietor"))
		{
			user_type = "individual";
		}
		else
		{
			user_type = "entity";
		}
	}
	else
	{
		user_type = "individual";
	}
	details = Map();
	message1 = "";
	// Sivaranjani added the below mentioned condition for the masked
	// 	bank_account = "XXXXXXXXXXXXX7671";
	// 	penny_drop_acc = "110229436365";
	/*
		JIRA ID : CTLZ-40535
		TYPE.   : Permanent Fix
		AUTHOR  : Shankar 
		DATE    : 27-June-2025
	*/
	// Changes Start
	bank_name_from_post_sanction = post_sanction.getJSON("Bank_Name");
	// Changes End
	// CTLZ-40535 - Muthuraj - Permanent Fix - Starts - 27/06/25
	Bypassing_bank_list = {"BANK OF BARODA","BANK OF BARODA, INDIA","CANARA BANK"};
	// CTLZ-40535 - Muthuraj - Permanent Fix - Starts - 07/07/2025
	if(!isNull(bank_account) && !isNull(penny_drop_acc))
	{
		info "Bank Acc No: " + bank_account + "Penny Drop Acc No: " + penny_drop_acc;
		if(bank_account.find("X") >= 0 || bank_account.find("x") >= 0)
		{
			// bank_acc_last4 = bank_account.subString(bank_account.length() - 4,bank_account.length()); /* Commented-40535 */
			bank_acc_last4 = standalone.CSEL_BankAccMaskingUtil(bank_name_from_post_sanction,bank_account);
			/* Newly added -40535 */
			info bank_acc_last4;
			// penny_drop_acc_last4 = penny_drop_acc.subString(penny_drop_acc.length() - 4,penny_drop_acc.length()); /* Commented-40535 */
			penny_drop_acc_last4 = standalone.CSEL_BankAccMaskingUtil(bank_name_from_post_sanction,penny_drop_acc);
			/* Newly added -40535 */
			info penny_drop_acc_last4;
			if(bank_acc_last4 != penny_drop_acc_last4)
			{
				info "Last 4 Digits Not matched";
				message1 = "Entered Last 4 digits Penny drop account number not matched with the Masked Account number";
				return message1;
			}
			// CTLZ-40535 - Muthuraj - Permanent Fix - Starts - 07/07/2025
			else if(bank_account.length() != penny_drop_acc.length() && !Bypassing_bank_list.contains(bank_name_from_post_sanction.toUpperCase()))
			{
				info "Length not matched";
				message1 = "Entered Penny drop account number length not matched with the Masked Account number ";
				return message1;
			}
			// CTLZ-40535 - Muthuraj - Permanent Fix - Starts - 07/07/2025
			else
			{
				info "Account_number_masked in the penny drop screen";
				details.put("account_number",penny_drop_acc);
			}
		}
		else
		{
			info "Account number not masked";
			details.put("account_number",bank_account);
		}
	}
	// Sivaranjani ended
	// 	details.put("account_number",bank_account);
	if(holder_name != null && holder_name != "")
	{
		// Sandhya- 27/12/24 - penny drop special characters removal
		reg_x = "[^[0-9A-Za-z ]{1}[0-9A-Za-z \\s]{0}]";
		holder_name = holder_name.replaceAllIgnoreCase(reg_x,"");
		info holder_name;
		details.put("account_holder_name",holder_name);
	}
	else
	{
		details.put("account_holder_name",applicant_name);
	}
	// details.put("account_holder_name",post_sanction.get("Bank_Holder_Name"));
	details.put("ifsc",ifsc);
	details.put("name_match_type",user_type);
	details.put("use_combined_solution","Y");
	details.put("allow_partial_match",true);
	urlval = "https://phonebridge.zoho.in/bfsibridge/v1/features/BANKACCOUNTVERIFICATIONADV/actions/execute";
	execute = Map();
	execute.put("consent_obtained",true);
	// 	execute.put("mode","sync");
	execute.put("details",details);
	lt = List();
	lt.add("execution_path");
	body = Map();
	body.put("data",execute);
	body.put("include",lt);
	info body;
	loggermap = Map();
	loggermap.put("Request_Time",zoho.currenttime);
	// 	testing purpose
	if(app_no == "170000006352" || app_no == "170000008374")
	{
		// 		response = {"data":{"execution_status":"failed","execution_path":{{"api_name":"BANKACCOUNTVERIFICATIONADV_API","request":{"url":"https://ustgapig.chola.murugappa.com/karzaapi/1.0.0/v3/bankacc-verification","request_method":"POST","request_body":{"useCombinedSolution":"Y","nameMatchType":"individual","allowPartialMatch":true,"accountNumber":"50100083503990","ifsc":"SBIN0000800","consent":"Y","accountHolderName":"MR ESHWAR REDDY ELURI"},"request_params":{},"request_headers":{"Authorization":"Bearer eyJ4NXQiOiJOMkpqTWpOaU0yRXhZalJrTnpaalptWTFZVEF4Tm1GbE5qZzRPV1UxWVdRMll6YzFObVk1TlEiLCJraWQiOiJNREpsTmpJeE4yRTFPR1psT0dWbU1HUXhPVEZsTXpCbU5tRmpaalEwWTJZd09HWTBOMkkwWXpFNFl6WmpOalJoWW1SbU1tUTBPRGRpTkRoak1HRXdNQV9SUzI1NiIsImFsZyI6IlJTMjU2In0.eyJzdWIiOiJhcGltYW5hZ2VyIiwiYXV0IjoiQVBQTElDQVRJT04iLCJhdWQiOiJKN2Y5VUhMRW9HV1FSTVliYlJ0ZldaV2tRMTBhIiwibmJmIjoxNzc3MDM0MjQ2LCJhenAiOiJKN2Y5VUhMRW9HV1FSTVliYlJ0ZldaV2tRMTBhIiwic2NvcGUiOiJkZWZhdWx0IiwiaXNzIjoiaHR0cHM6XC9cL3VzdGdhcGkuY2hvbGEubXVydWdhcHBhLmNvbTo0NDNcL29hdXRoMlwvdG9rZW4iLCJleHAiOjE4MDg1OTE4NDYsImlhdCI6MTc3NzAzNDI0NiwianRpIjoiZmM5NmRkZDAtNzI3Mi00OGQ3LWFkNGQtM2U1MjhhNWNmZTVhIn0.Rpjdv9Ze7_dePJpTZ4mVT2afwH4oIsdzuBV1v8C_nXv5cp3TqPTsrFmrDedAXLDbmFAMy4z3VOfqt7ALr8lTfykpNX4eXGYPlrSRoq1ybLFFps4k6uIedkKhg9VRMKm3iVr-pqVDSL8ZgAeezCsavJlkBvUxPaBhVAQigaj3WCcGEWemkkqwqg9h9Hb7zzN0-mEH5GCLsDbdxNSNdMsi2dAWE3PdsTQlBve7fys9NQoBGezUIqAlv3mOlQbtwPx15wcMKNiZtU6I6LSFplxZ_LwGFqn1O_NurWU-qepB4Uoq2yfIRneDf-KJt5FOYiXx38x7TsTPUbxltBP9VIoQjA"},"requested_time":1738069919205},"response":{"response_body":{"requestId":"7f96103f-f92e-4fb0-a93a-54d5f98561b4","result":{"data":{"source":{{"statusAsPerSource":"INVALID","data":{"accountNumber":"50100083503990","ifsc":"SBIN0000800","accountName":"","bankResponse":"INVALID TRANSACTION","bankTxnStatus":false,"bankRRN":"502818989678","statusCode":"KC52"},"isValid":false}},"identifier":"PENNY"},"comparisionData":{"inputVsSource":{"flags":{"accountHolderName":null},"validity":"INVALID"}}},"statusCode":101},"response_headers":{"allow":"POST, OPTIONS","server":"volt-adc","expires":"0","x-envoy-upstream-service-time":"1885","Access-Control-Allow-Origin":"*","x-amzn-requestid":"7f96103f-f92e-4fb0-a93a-54d5f98561b4","Access-Control-Allow-Methods":"POST","x-frame-options":"DENY","Access-Control-Expose-Headers":"","referrer-policy":"strict-origin-when-cross-origin","Set-Cookie":"TS01dc4fc6=013a655396c4fc41d7108f08134c0470f0f7373c852f477f7541f6846ff6365d5395e73bc50665b8c22d761e97b8213a545001f7f2; Path=/; Secure; HttpOnly; SameSite=Strict;","cache-control":"no-cache, no-store, must-revalidate, pre-check=0, post-check=0, max-age=0, s-maxage=0","Content-Type":"application/json","Transfer-Encoding":"chunked","x-permitted-cross-domain-policies":"all","expect-ct":"max-age=31536000","Date":"Tue, 28 Jan 2025 13:12:01 GMT","Access-Control-Allow-Headers":"authorization,Access-Control-Allow-Origin,Content-Type,SOAPAction,apikey,Internal-Key,x-karza-key,Authorization","pragma":"no-cache","strict-transport-security":"max-age=31536000","activityid":"09d3c4a7-accd-4fe0-a806-ed76d4a22cd2","content-security-policy":"default-src 'self'; script-src 'self' 'unsafe-inline';","x-content-type-options":"nosniff","x-xss-protection":"1; mode=block","x-volterra-location":"mb2-mum"},"status":200,"response_time":1738069921192},"time_taken":1987,"exception":null}},"result":{"error_message":"Invalid Transaction Type","error_code":"KC21"}}};
		// 	testing purpose
	}
	else
	{
		response = invokeurl
		[
			url :urlval
			type :POST
			parameters:body.toString()
			headers:header_data
			connection:"bfsibridgeusingoauth"
			content-type:"application/json"
		];
	}
	info response;
	loggermap.put("Response_Time",zoho.currenttime);
	loggermap.put("API","Bank Account Verification Advanced(Penny Drop)");
	loggermap.put("Name","Bank Account Verification Advanced(Penny Drop) API");
	loggermap.put("Response",response.toString());
	loggermap.put("API_triggered_user",{"id":userid});
	loggermap.put("Loan_Application",{"id":loan_id});
	loggermap.put("Application_Number",app_no);
	updatemap = Map();
	// 	message1 = "";
	bank_account_map = Map();
	if(response.get("data").get("execution_path") != null)
	{
		if(!post_sanction.get("First_time_Penny_drop_done"))
		{
			updatemap.put("First_time_Penny_drop_done",true);
		}
		updatemap.put("Failed",false);
		if(response.get("data").get("execution_path").get(0).get("response").get("status") == 200)
		{
			if(retry_count <= 2)
			{
				retry_count = retry_count + 1;
			}
			else
			{
				updatemap.put("show_penny_drop_button",true);
			}
			if(retry_count == 3)
			{
				updatemap.put("show_penny_drop_button",true);
			}
			// 		bank_account_map.put("Retry_count",retry_count.toString());
			if(response.get("data").get("execution_path").get(0).get("response").get("response_body").get("statusCode") == 101)
			{
				bank_account_map.put("Retry_count",retry_count.toString());
				detail = response.get("data").get("execution_path").get(0).get("response").get("response_body");
				info detail;
				info "in success";
				detail = detail.get("result").get("data").get("source").get(0);
				updatemap.put("Status_as_per_Source",detail.get("statusAsPerSource"));
				updatemap.put("Account_Name",detail.get("data").get("accountName"));
				updatemap.put("Bank_Response",detail.get("data").get("bankResponse"));
				updatemap.put("Identifier",response.get("data").get("execution_path").get(0).get("response").get("response_body").get("result").get("data").get("identifier"));
				if(response.get("data").get("result").get("comparision_data") != null)
				{
					updatemap.put("Name_match_Score",(response.get("data").get("result").get("comparision_data").get("input_vs_source").get("flags").get("account_holder_name").get("name_match_score") * 100).toString());
					updatemap.put("Result",response.get("data").get("result").get("comparision_data").get("input_vs_source").get("flags").get("account_holder_name").get("name_match_result").toString());
					updatemap.put("Validity",response.get("data").get("result").get("comparision_data").get("input_vs_source").get("validity"));
				}
				penny_master = zoho.crm.searchRecords("Masters","((Master_for:equals:Penny drop Master) and (Code:equals:" + detail.get("data").get("statusCode") + "))",1,200,{"delay":false});
				info "penny_master" + penny_master;
				// 				name_match = 34;
				// 				updatemap.put("Name_match_Score",name_match.toString());
				info updatemap.get("Name_match_Score");
				if(penny_master.size() > 0)
				{
					penny_master = penny_master.get(0);
					description = penny_master.get("Description");
					status = penny_master.get("Category");
					hardstop_required = penny_master.get("Hardstop");
				}
				if(ifnull(status,"").containsIgnoreCase("success"))
				{
					updatemap.put("Hardstop_BSV",false);
					bank_account_map.put("Hardstop",false);
					// 					updatemap.put("Penny_Drop_Status","Success");
					message1 = "Penny drop successful";
					// Sivaranjani added the below mentioned condition for Name Match score
					info "Name Match Score:" + updatemap.get("Name_match_Score");
					if(!isnull(updatemap.get("Name_match_Score")))
					{
						if(updatemap.get("Name_match_Score") > 85)
						{
							info "Success";
							updatemap.put("show_penny_drop_button",true);
							bank_account_map.put("Penny_drop_status","Success");
							updatemap.put("Penny_Drop_Status","Success");
						}
						else
						{
							//CTLZ-40507 - swathi - name similarity
							if(loan.get("Loan_Product_Type") == "Business Loan" && loan.get("Constitution_Type") == "Sole Proprietor")
							{
								try 
								{
									loggermap_name = Map();
									loggermap_name.put("Request_Time",zoho.currenttime);
									response = standalone.namesimilarity(updatemap.get("Account_Name"),loan.get("Entity_Name"),loan_id);
									loggermap_name.put("Response_Time",zoho.currenttime);
									loggermap_name.put("API","Name Similarity entity name");
									loggermap_name.put("Name","Name Similarity");
									loggermap_name.put("Response",response.toString());
									loggermap_name.put("API_triggered_user",{"id":userid});
									loggermap_name.put("Loan_Application",{"id":loan_id});
									loggermap_name.put("Application_Number",app_no);
									request = response.get("data").get("execution_path").get(0).get("request");
									if(request.containskey("request_headers"))
									{
										loggermap.put("Triggered_From","API");
									}
									else
									{
										loggermap.put("Triggered_From","Subform");
									}
									if(response.get("data").get("execution_status") == "executed")
									{
										loggermap_name.put("API_Call_Status","Success");
										// 					info response.get("data").get("execution_path").get(0).get("time_taken") / 1000;
										loggermap_name.put("Time_Taken",(response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
										name_score_entity = response.get("data").get("execution_path").get(0).get("response").get("response_body").get("result").get("score");
										//updatemap.put("Name_match_Score",(name_score * 100).round(2).toString());
										if(updatemap.get("Name_match_Score") > 85)
										{
											info "Success";
											bank_account_map.put("Penny_drop_status","Success");
											updatemap.put("Penny_Drop_Status","Success");
											updatemap.put("show_penny_drop_button",true);
										}
										else
										{
											info "Empty";
											bank_account_map.put("Penny_drop_status","Name Match");
											updatemap.put("Penny_Drop_Status","Name Match");
											//Sivaranjani added - CTLZ-49822 - Penny drop button hide
											updatemap.put("show_penny_drop_button",true);
											//Sivaranjani ended
										}
									}
									else
									{
										loggermap_name.put("API_Call_Status","Failed");
									}
									info zoho.crm.createRecord("Logger",loggermap_name);
								}
								catch (e)
								{
									info "error in name similarity";
								}
								try 
								{
									loggermap_name = Map();
									loggermap_name.put("Request_Time",zoho.currenttime);
									response = standalone.namesimilarity(updatemap.get("Account_Name"),loan.get("Name1"),loan_id);
									loggermap_name.put("Response_Time",zoho.currenttime);
									loggermap_name.put("API","Name Similarity indiviual name");
									loggermap_name.put("Name","Name Similarity");
									loggermap_name.put("Response",response.toString());
									loggermap_name.put("API_triggered_user",{"id":userid});
									loggermap_name.put("Loan_Application",{"id":loan_id});
									loggermap_name.put("Application_Number",app_no);
									request = response.get("data").get("execution_path").get(0).get("request");
									if(request.containskey("request_headers"))
									{
										loggermap.put("Triggered_From","API");
									}
									else
									{
										loggermap.put("Triggered_From","Subform");
									}
									if(response.get("data").get("execution_status") == "executed")
									{
										loggermap_name.put("API_Call_Status","Success");
										// 					info response.get("data").get("execution_path").get(0).get("time_taken") / 1000;
										loggermap_name.put("Time_Taken",(response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
										name_score_indiviual = response.get("data").get("execution_path").get(0).get("response").get("response_body").get("result").get("score");
										//updatemap.put("Name_match_Score",(name_score * 100).round(2).toString());
										if(updatemap.get("Name_match_Score") > 85)
										{
											info "Success";
											bank_account_map.put("Penny_drop_status","Success");
											updatemap.put("Penny_Drop_Status","Success");
											updatemap.put("show_penny_drop_button",true);
										}
										else
										{
											info "Empty";
											bank_account_map.put("Penny_drop_status","Name Match");
											updatemap.put("Penny_Drop_Status","Name Match");
											// Sivaranjani added - CTLZ-49822 - Penny drop button hide
											updatemap.put("show_penny_drop_button",true);
											//Sivaranjani ended
										}
									}
									else
									{
										loggermap_name.put("API_Call_Status","Failed");
									}
									info zoho.crm.createRecord("Logger",loggermap_name);
								}
								catch (e)
								{
									info "error in name similarity";
								}
								if(name_score_entity > name_score_indiviual)
								{
									updatemap.put("Name_match_Score",(name_score_entity * 100).round(2).toString());
								}
								else if(name_score_entity < name_score_indiviual)
								{
									updatemap.put("Name_match_Score",(name_score_indiviual * 100).round(2).toString());
								}
								else if(name_score_entity == name_score_indiviual)
								{
									updatemap.put("Name_match_Score",(name_score_indiviual * 100).round(2).toString());
								}
							}
							else
							{
								info "Empty";
								bank_account_map.put("Penny_drop_status","Name Match");
								updatemap.put("Penny_Drop_Status","Name Match");
								//Sivaranjani added - CTLZ-49822 - Penny drop button hide
								updatemap.put("show_penny_drop_button",true);
								//Sivaranjani ended
							}
						}
					}
					// 					bank_account_map.put("Penny_drop_status","Success");
					// 					Sivaranjani ended the below mentioned condition for Name Match score
					bank_account_map.put("First_time_performed",true);
					// 		bank_account_map.put("Penny_drop_status","Success");
				}
				else if(ifnull(status,"").containsIgnoreCase("error"))
				{
					// 				if(app_no == "170000005616")
					// 				{
					if(hardstop_required)
					{
						updatemap.put("Hardstop_BSV",true);
						bank_account_map.put("Hardstop",true);
					}
					else
					{
						updatemap.put("Hardstop_BSV",false);
						bank_account_map.put("Hardstop",false);
					}
					// 				}
					updatemap.put("Penny_Drop_Status","Error");
					bank_account_map.put("Penny_drop_status","Error");
					bank_account_map.put("First_time_performed",true);
					bank_account_map.put("Recent_Error_Code",detail.get("data").get("statusCode"));
					attempts_left = 3 - retry_count;
					if(attempts_left == 0)
					{
						attempt_message = ". You have no attempts left for this bank account.";
					}
					else if(attempts_left == 1)
					{
						attempt_message = ". You have 1 attempt left for this bank account.";
					}
					else
					{
						attempt_message = ". You have " + attempts_left.toString() + " attempts left for this bank account.";
					}
					// 				if(no_banks)
					// 				{
					// 					if(attempts_left == 0)
					// 					{
					// 						updatemap.put("Failed",true);
					// 					}
					// 				}
					// 				else
					// 				{
					// 					updatemap.put("Failed",true);
					// 				}
					message1 = "Penny drop error due to " + detail.get("data").get("statusCode") + " - " + description + attempt_message;
				}
				else
				{
					// 				if(app_no == "170000005616")
					// 				{
					if(hardstop_required)
					{
						updatemap.put("Hardstop_BSV",true);
						bank_account_map.put("Hardstop",true);
					}
					else
					{
						updatemap.put("Hardstop_BSV",false);
						bank_account_map.put("Hardstop",false);
					}
					// 				}
					updatemap.put("show_penny_drop_button",true);
					updatemap.put("Penny_Drop_Status","Failure");
					bank_account_map.put("First_time_performed",true);
					// 				updatemap.put("Failed",true);
					bank_account_map.put("Penny_drop_status","Failure");
					message1 = "Penny drop failed due to " + detail.get("data").get("statusCode") + " - " + description;
				}
				loggermap.put("API_Call_Status","Success");
				info response.get("data").get("execution_path").get(0).get("time_taken") / 1000;
				loggermap.put("Time_Taken",(response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
				// 	message1 = "Penny drop successful";
			}
			else
			{
				loggermap.put("API_Call_Status","Failed");
				// 			updatemap.put("Penny_Drop_Status","Failure");
				// 			bank_account_map.put("Penny_drop_status","Failure");
				info updatemap;
				message1 = "Penny drop failed due to " + response.get("data").get("result").get("error_message");
				if(response.get("data").get("execution_path").get(0).get("response").get("response_body").get("statusCode") == 104)
				{
					message1 = "Max Retries are exceeded. Kindly contact IT Admin to process your case further.";
				}
			}
		}
		else
		{
			loggermap.put("API_Call_Status","Failed");
			// 		updatemap.put("Penny_Drop_Status","Failure");
			// 		bank_account_map.put("Penny_drop_status","Failure");
			info updatemap;
			message1 = "Penny drop failed due to " + response.get("data").get("result").get("error_message");
		}
	}
	else
	{
		loggermap.put("API_Call_Status","Failed");
		// 	updatemap.put("Penny_Drop_Status","Failure");
		// 	bank_account_map.put("Penny_drop_status","Failure");
		info updatemap;
		message1 = "Penny drop failed due to " + response.get("data").get("message");
	}
	info zoho.crm.updateRecord("Employer_Search",bank_account_id,bank_account_map);
	// if(no_banks)
	// {
	// 	if(limit == null)
	// 	{
	// 		updatemap.put("Retry_count","1");
	// 	}
	// 	else if(limit == "1")
	// 	{
	// 		updatemap.put("Retry_count","2");
	// 	}
	// 	if(limit == "2")
	// 	{
	// 		updatemap.put("Retry_count","3");
	// 	}
	// 	if(limit == "3")
	// 	{
	// 		updatemap.put("Retry_count","Limit Exceeded");
	// 	}
	// }
	info updatemap;
	// if(!no_banks)
	// {
	not_failed_flag = false;
	banks = zoho.crm.searchRecords("Employer_Search","(Lead_ID:equals:" + app_no + ")");
	for each  k in banks
	{
		if(k.get("Penny_drop_status") == "Failure")
		{
		}
		else if(k.get("Penny_drop_status") == "Error")
		{
			if(k.get("Retry_count") == "3")
			{
			}
			else
			{
				not_failed_flag = true;
			}
		}
		else
		{
			not_failed_flag = true;
		}
	}
	info "not_failed_flag" + not_failed_flag;
	if(not_failed_flag)
	{
		updatemap.put("Multi_bank_BSV",false);
	}
	else
	{
		updatemap.put("Multi_bank_BSV",true);
		if(no_banks && !updatemap.get("Hardstop_BSV"))
		{
			updatemap.put("Change_Bank_A2ccount_Number",true);
		}
		//Check if FCU doc is sampled
		try 
		{
			fcu_rel = zoho.crm.getRelatedRecords("FCU1","Accounts",loan_id);
			if(fcu_rel.size() > 0)
			{
				fcu_rec_id = fcu_rel.get(0).getJSON("id");
				fcu_rec = zoho.crm.getRecordById("Fraud_Control_Unit_1",fcu_rec_id);
				//search bank in app docs
				info "bank_account fcu" + bank_account;
				app_docs = fcu_rec.getJSON("Applicant_Documents1");
				is_bank_sampled = false;
				for each  doc in app_docs
				{
					//info doc.getJSON("A_C_No");
					if(ifnull(doc.getJSON("A_C_No"),"").equalsIgnoreCase(bank_account) && ifnull(doc.getJSON("Document_Review_Status"),"").equalsIgnoreCase("Sampled"))
					{
						is_bank_sampled = true;
					}
				}
				info "sampled app docs" + is_bank_sampled;
				//search bank in co-app docs
				coapp_docs = fcu_rec.getJSON("Co_Applicant_Documents");
				for each  doc in coapp_docs
				{
					if(ifnull(doc.getJSON("A_C_No"),"").equalsIgnoreCase(bank_account) && ifnull(doc.getJSON("Document_Review_Status"),"").equalsIgnoreCase("Sampled"))
					{
						is_bank_sampled = true;
					}
				}
				info "sampled coapp docs" + is_bank_sampled;
			}
			info "is_bank_sampled" + is_bank_sampled;
			if(is_bank_sampled)
			{
				updatemap.put("FCU_status","Not Initiated");
				updatemap.put("FCU_record_status","Not needed");
				if(ifnull(loan.getJSON("Product_Program"),"").equalsIgnoreCase("VF Repayment Surrogate"))
				{
					updatemap.put("Reason_for_FCU_not_initiated","FCU for bank not applicable for VF Repayment Surrogate");
				}
				else
				{
					updatemap.put("Reason_for_FCU_not_initiated","Already FCU sampled for bank account no. " + bank_account + "");
				}
			}
			else
			{
				updatemap.put("FCU_status","Initiated");
			}
		}
		catch (e)
		{
			info e;
			emp = Map();
			emp.put("details",dmp);
			emp.put("error_message",e.toString());
			emp.put("action_performed","penny_drop_api > Condition based record updating.");
			info emp;
			info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
		}
	}
	info updatemap;
	info zoho.crm.updateRecord("Post_Sanction",id,updatemap);
	info zoho.crm.createRecord("Logger",loggermap);
}
catch (e)
{
	emp = Map();
	emp.put("details",dmp);
	emp.put("error_message",e.toString());
	emp.put("action_performed","penny_drop_api > Overall catch.");
	info emp;
	info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
}
return message1;
}
